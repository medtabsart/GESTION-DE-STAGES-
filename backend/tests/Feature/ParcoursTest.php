<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ParcoursTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role): User
    {
        static $n = 0;
        $n++;

        return User::create(['nom' => "N$n", 'prenom' => "P$n", 'email' => "u$n@test.ma", 'password' => bcrypt('password123'), 'role' => $role, 'actif' => true]);
    }

    public function test_parcours_complet(): void
    {
        Storage::fake('private');
        $admin = $this->user('admin');
        Sanctum::actingAs($admin);

        $enc = $this->postJson('/api/users', ['nom' => 'E', 'prenom' => 'E', 'email' => 'enc@test.ma', 'password' => 'password123', 'role' => 'encadrant'])->assertCreated()->json('id');
        $stg = $this->postJson('/api/users', ['nom' => 'S', 'prenom' => 'S', 'email' => 'stg@test.ma', 'password' => 'password123', 'role' => 'stagiaire'])->assertCreated()->json('id');
        $this->putJson("/api/users/$stg", ['nom' => 'S2'])->assertOk()->assertJsonPath('nom_complet', 'S S2');

        $payload = ['encadrant_id' => $enc, 'stagiaire_id' => $stg, 'date_debut' => '2026-01-01'];
        $this->postJson('/api/assignments', $payload)->assertCreated();
        $second = $this->postJson('/api/assignments', $payload)->assertCreated()->json('id');
        $this->deleteJson("/api/assignments/$second")->assertOk();
        $this->postJson('/api/assignments', $payload)->assertCreated();
        $this->getJson('/api/users?search=&role=&per_page=200')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson('/api/assignments')->assertOk();

        $stage = $this->postJson('/api/stages', ['intitule' => 'Stage', 'organisme' => 'ACME', 'date_debut' => '2026-01-01', 'date_fin' => '2027-06-01', 'statut' => 'en_cours', 'encadrant_id' => $enc, 'stagiaire_id' => $stg])->assertCreated()->json('id');
        $this->putJson("/api/stages/$stage", ['intitule' => 'Stage 2'])->assertOk();
        $this->getJson('/api/stages')->assertOk();
        $this->patchJson("/api/stages/$stage/status", ['statut' => 'termine'])->assertOk()->assertJsonPath('id', $stage);
        $this->patchJson("/api/users/$stg/status", ['actif' => true])->assertOk()->assertJsonPath('id', $stg);
        $this->getJson('/api/statistics')->assertOk();
        $this->getJson('/api/dashboard')->assertOk();

        $encadrant = User::find($enc);
        $stagiaire = User::find($stg);

        Sanctum::actingAs($stagiaire);
        $this->getJson('/api/dashboard')->assertOk();
        $doc = $this->post('/api/documents', ['titre' => 'R', 'type' => 'autre', 'fichier' => UploadedFile::fake()->create('r.pdf', 10, 'application/pdf')], ['Accept' => 'application/json'])->assertCreated()->json('id');
        $projet = $this->postJson('/api/pfe-projects', ['titre' => 'PFE'])->assertCreated()->json();
        $this->postJson('/api/pfe-projects', ['titre' => 'PFE bis'])->assertStatus(422);
        $phase = $projet['phases'][0]['id'];
        $this->patchJson("/api/pfe-phases/$phase/status", ['statut' => 'terminee'])->assertOk();
        $livrable = $this->postJson('/api/pfe-deliverables', ['projet_id' => $projet['id'], 'phase_id' => $phase, 'titre' => 'Cahier', 'categorie' => 'rapport', 'url' => 'https://example.com'])->assertCreated()->json('id');
        $this->getJson('/api/pfe-projects')->assertOk()->assertJsonPath('data.0.statut_global', 'en_cours');

        $fichier = $this->post('/api/pfe-deliverables', ['projet_id' => $projet['id'], 'titre' => 'Rapport', 'categorie' => 'rapport', 'fichier' => UploadedFile::fake()->create('v1.pdf', 10)], ['Accept' => 'application/json'])->assertCreated()->json('id');
        $this->post("/api/pfe-deliverables/$fichier", ['_method' => 'PUT', 'titre' => 'Rapport', 'fichier' => UploadedFile::fake()->create('v2.pdf', 10)], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('version', 2);
        $this->getJson("/api/pfe-projects/{$projet['id']}")->assertOk()->assertJsonCount(2, 'livrables');

        Sanctum::actingAs($encadrant);
        $this->get("/api/pfe-deliverables/$fichier/download")->assertOk();
        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/statistics')->assertOk();
        $this->getJson('/api/stages?statut=')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/my-interns')->assertOk()->assertJsonCount(1);
        $this->getJson("/api/my-interns/$stg")->assertOk()->assertJsonCount(1, 'stages');
        $this->getJson('/api/documents')->assertOk()->assertJsonCount(1, 'data');
        $this->get("/api/documents/$doc/download")->assertOk();
        $this->postJson("/api/pfe-deliverables/$livrable/review", ['decision' => 'valide'])->assertCreated();
        $conv = $this->postJson('/api/conversations', ['stagiaire_id' => $stg])->assertCreated()->json('id');
        $this->postJson("/api/conversations/$conv/messages", ['contenu' => 'Salam'])->assertCreated();
        $this->getJson("/api/conversations/$conv")->assertOk()->assertJsonPath('id', $conv);
        $this->postJson('/api/announcements', ['contenu' => 'Annonce'])->assertCreated();

        Sanctum::actingAs($stagiaire);
        $this->getJson('/api/conversations')->assertOk()->assertJsonCount(2);
        $msg = $this->getJson("/api/conversations/$conv/messages")->assertOk()->json('data.0.id');
        $this->postJson("/api/messages/$msg/read")->assertOk();
        $this->assertEquals(0, collect($this->getJson('/api/conversations')->json())->firstWhere('id', $conv)['non_lus_count']);

        $this->deleteJson("/api/documents/$doc")->assertOk();
        $this->assertDatabaseMissing('documents', ['id' => $doc]);

        Sanctum::actingAs($this->user('stagiaire'));
        $this->getJson("/api/pfe-projects/{$projet['id']}/deliverables")->assertForbidden();
        $this->postJson('/api/pfe-deliverables', ['projet_id' => $projet['id'], 'titre' => 'x', 'categorie' => 'x', 'url' => 'https://example.com'])->assertForbidden();
    }

    public function test_import_excel(): void
    {
        $encadrant = $this->user('encadrant');
        $ligne = ['prenom' => 'Omar', 'nom' => 'Test', 'email' => 'Omar@Test.ma'];

        Sanctum::actingAs($this->user('stagiaire'));
        $this->postJson('/api/users/import', ['users' => [$ligne]])->assertForbidden();

        Sanctum::actingAs($encadrant);
        $this->postJson('/api/users/import', ['users' => [$ligne + ['role' => 'admin']]])->assertStatus(422);
        // une ligne fausse : rien n'est créé
        $this->postJson('/api/users/import', ['users' => [$ligne, ['prenom' => 'x', 'nom' => 'y', 'email' => 'faux']]])->assertStatus(422);
        $this->assertDatabaseMissing('users', ['email' => 'omar@test.ma']);

        $mdp = $this->postJson('/api/users/import', ['users' => [$ligne]])->assertCreated()->json('users.0.password');
        $this->assertEquals(10, strlen($mdp));
        $this->getJson('/api/my-interns')->assertOk()->assertJsonCount(1);
        $this->postJson('/api/users/import', ['users' => [$ligne]])->assertStatus(422);
    }

    public function test_affectation_par_filiere(): void
    {
        $admin = $this->user('admin');
        $a = $this->user('encadrant');
        $b = $this->user('encadrant');
        $base = ['nom' => 'N', 'prenom' => 'P', 'password' => 'password123'];
        $encadrantDe = fn (int $id) => \App\Models\EncadrantStagiaire::where('stagiaire_id', $id)->where('actif', true)->pluck('encadrant_id')->all();

        Sanctum::actingAs($admin);
        // stagiaire créé avant que la filière soit confiée
        $tot = $this->postJson('/api/users', $base + ['email' => 'tot@t.ma', 'role' => 'stagiaire', 'filiere' => 'devowfs 202'])->assertCreated()->json('id');
        $this->assertEquals([], $encadrantDe($tot));
        $this->putJson("/api/users/{$a->id}", ['filieres_encadrees' => 'DEVOWFS202'])->assertOk();
        $this->assertEquals([$a->id], $encadrantDe($tot));
        // stagiaire créé après
        $tard = $this->postJson('/api/users', $base + ['email' => 'tard@t.ma', 'role' => 'stagiaire', 'filiere' => 'DEVOWFS202'])->json('id');
        $this->assertEquals([$a->id], $encadrantDe($tard));
        // une filière n'a qu'un encadrant
        $this->putJson("/api/users/{$b->id}", ['filieres_encadrees' => 'DEVOWFS202, DEVOWFS201'])->assertStatus(422);
        $this->putJson("/api/users/{$b->id}", ['filieres_encadrees' => 'DEVOWFS201'])->assertOk();
        $this->putJson("/api/users/$tard", ['filiere' => 'DEVOWFS201'])->assertOk();
        $this->assertEquals([$b->id], $encadrantDe($tard));
        $this->putJson("/api/users/{$a->id}", ['filieres_encadrees' => null])->assertOk();
        $this->assertEquals([], $encadrantDe($tot));

        // un encadrant n'importe que dans ses filières
        Sanctum::actingAs($b);
        $ligne = ['prenom' => 'I', 'nom' => 'J', 'email' => 'imp@t.ma'];
        $this->postJson('/api/users/import', ['users' => [$ligne + ['filiere' => 'AUTRE1']]])->assertStatus(422);
        $this->postJson('/api/users/import', ['users' => [$ligne]])->assertCreated();
        $this->assertDatabaseHas('users', ['email' => 'imp@t.ma', 'filiere' => 'DEVOWFS201']);
    }

    public function test_annonce_notifie_par_cloche_email_et_sms(): void
    {
        \Illuminate\Support\Facades\Http::fake();
        config(['services.httpsms' => ['key' => 'k', 'from' => '+212600000000', 'only_to' => null], 'mail.default' => 'array']);
        $encadrant = $this->user('encadrant');
        $stagiaire = $this->user('stagiaire');
        $stagiaire->update(['telephone' => '06 12 34 56 78']);
        \App\Models\EncadrantStagiaire::create(['encadrant_id' => $encadrant->id, 'stagiaire_id' => $stagiaire->id, 'date_debut' => now(), 'actif' => true]);

        Sanctum::actingAs($encadrant);
        $this->postJson('/api/announcements', ['contenu' => 'Réunion lundi'])->assertCreated();

        \Illuminate\Support\Facades\Http::assertSent(fn ($r) => $r['to'] === '+212612345678' && $r->hasHeader('x-api-key', 'k'));
        $this->assertCount(1, app('mailer')->getSymfonyTransport()->messages());

        Sanctum::actingAs($stagiaire);
        $this->getJson('/api/notifications')->assertOk()->assertJsonPath('data.0.donnees.message', 'Réunion lundi');
        $this->getJson('/api/conversations')->assertOk()->assertJsonCount(1);
    }

    public function test_mot_de_passe_oublie(): void
    {
        $user = $this->user('stagiaire');
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();
    }
}
