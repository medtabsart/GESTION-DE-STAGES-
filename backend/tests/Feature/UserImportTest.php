<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use ZipArchive;

class UserImportTest extends TestCase
{
    use RefreshDatabase;

    private const HEADER = ['Email', 'Password', 'Role'];

    private function actingAsRole(string $role): void
    {
        Sanctum::actingAs(User::create(['nom' => 'N', 'prenom' => 'P', 'email' => "$role@test.ma", 'password' => bcrypt('password123'), 'role' => $role, 'actif' => true]));
    }

    private function xlsx(array $rows): UploadedFile
    {
        $data = '';
        foreach ($rows as $i => $row) {
            $data .= '<row r="' . ($i + 1) . '">';
            foreach ($row as $j => $value) {
                $data .= '<c r="' . chr(65 + $j) . ($i + 1) . '" t="inlineStr"><is><t>' . e($value) . '</t></is></c>';
            }
            $data .= '</row>';
        }

        $path = tempnam(sys_get_temp_dir(), 'xlsx');
        $zip = new ZipArchive();
        $zip->open($path, ZipArchive::OVERWRITE);
        $zip->addFromString('xl/workbook.xml', '<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="F" sheetId="1" r:id="rId1"/></sheets></workbook>');
        $zip->addFromString('xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>');
        $zip->addFromString('xl/worksheets/sheet1.xml', "<worksheet><sheetData>$data</sheetData></worksheet>");
        $zip->close();

        return new UploadedFile($path, 'users.xlsx', null, null, true);
    }

    private function import(array $rows)
    {
        return $this->post('/api/users/import', ['fichier' => $this->xlsx($rows)], ['Accept' => 'application/json']);
    }

    public function test_admin_importe_tous_les_roles_et_les_comptes_peuvent_se_connecter(): void
    {
        $this->actingAsRole('admin');

        $this->import([
            self::HEADER,
            ['jean.dupont@gmail.com', 'Password123', 'Stagiaire'],
            ['user2@gmail.com', 'Password123', 'ENCADRANT'],
            ['user3@gmail.com', 'Password123', 'Admin'],
        ])->assertCreated()->assertJsonPath('created', 3);

        $user = User::where('email', 'jean.dupont@gmail.com')->firstOrFail();
        $this->assertSame(['Jean', 'Dupont', 'stagiaire', true], [$user->prenom, $user->nom, $user->role, $user->actif]);
        $this->assertTrue(Hash::check('Password123', $user->password));
        $this->postJson('/api/auth/login', ['email' => 'user2@gmail.com', 'password' => 'Password123'])->assertOk();
    }

    public function test_encadrant_peut_importer_mais_pas_creer_un_admin(): void
    {
        $this->actingAsRole('encadrant');

        $this->import([self::HEADER, ['a@gmail.com', 'Password123', 'Stagiaire'], ['b@gmail.com', 'Password123', 'Admin']])
            ->assertStatus(422)
            ->assertJsonPath('errors.fichier.0', 'Ligne 3 : seul un administrateur peut créer un compte administrateur.');
        $this->assertDatabaseCount('users', 1);

        $this->import([self::HEADER, ['a@gmail.com', 'Password123', 'Stagiaire'], ['b@gmail.com', 'Password123', 'Encadrant']])
            ->assertCreated();
        $this->assertDatabaseCount('users', 3);
    }

    public function test_stagiaire_et_visiteur_sont_refuses(): void
    {
        $rows = [self::HEADER, ['a@gmail.com', 'Password123', 'Stagiaire']];
        $this->import($rows)->assertUnauthorized();

        $this->actingAsRole('stagiaire');
        $this->import($rows)->assertForbidden();
        $this->assertDatabaseCount('users', 1);
    }

    public function test_une_seule_erreur_annule_tout_l_import(): void
    {
        $this->actingAsRole('admin');
        $valid = ['ok@gmail.com', 'Password123', 'Stagiaire'];

        foreach ([
            ['ADMIN@test.ma', 'Password123', 'Stagiaire'],
            ['OK@gmail.com', 'Password123', 'Stagiaire'],
            ['pas-un-email', 'Password123', 'Stagiaire'],
            ['x@gmail.com', 'Autre12345', 'Stagiaire'],
            ['x@gmail.com', 'court', 'Stagiaire'],
            ['x@gmail.com', 'Password123', 'Directeur'],
            ['x@gmail.com', 'Password123', 'Stagiaire', 'en trop'],
        ] as $invalid) {
            $this->import([self::HEADER, $valid, $invalid])->assertStatus(422)->assertJsonValidationErrors('fichier');
        }

        $this->import([['Email', 'Password'], ['a@gmail.com', 'Password123']])->assertStatus(422);
        $this->import([self::HEADER])->assertStatus(422);
        $this->post('/api/users/import', ['fichier' => UploadedFile::fake()->createWithContent('faux.xlsx', 'abc')], ['Accept' => 'application/json'])->assertStatus(422);
        $this->assertDatabaseCount('users', 1);
    }
}
