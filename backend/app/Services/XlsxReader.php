<?php

namespace App\Services;

use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

/**
 * Lecture minimale de la première feuille d'un classeur .xlsx (valeurs uniquement),
 * avec les extensions zip et SimpleXML de PHP.
 */
class XlsxReader
{
    private const MAX_XML_SIZE = 5 * 1024 * 1024;

    /**
     * @return array<int, array<int, string>> lignes indexées par numéro Excel, cellules par index de colonne (0 = A)
     */
    public function read(string $path): array
    {
        $zip = new ZipArchive();

        if ($zip->open($path) !== true) {
            throw new RuntimeException('Fichier Excel illisible.');
        }

        try {
            $strings = [];

            if ($zip->locateName('xl/sharedStrings.xml') !== false) {
                foreach ($this->xml($zip, 'xl/sharedStrings.xml')->xpath('/*/*[local-name()="si"]') as $item) {
                    $strings[] = $this->text($item);
                }
            }

            $rows = [];
            $number = 0;

            foreach ($this->xml($zip, $this->firstSheet($zip))->xpath('//*[local-name()="sheetData"]/*[local-name()="row"]') as $row) {
                $number = (int) ($row['r'] ?? $number + 1);
                $column = -1;
                $cells = [];

                foreach ($row->xpath('*[local-name()="c"]') as $cell) {
                    $column = isset($cell['r']) ? $this->columnIndex((string) $cell['r']) : $column + 1;
                    $value = (string) ($cell->xpath('*[local-name()="v"]')[0] ?? '');

                    $value = match ((string) $cell['t']) {
                        's' => $strings[(int) $value] ?? '',
                        'inlineStr' => $this->text($cell),
                        default => $value,
                    };

                    if (trim($value) !== '') {
                        $cells[$column] = $value;
                    }
                }

                if ($cells) {
                    $rows[$number] = $cells;
                }
            }

            return $rows;
        } finally {
            $zip->close();
        }
    }

    private function firstSheet(ZipArchive $zip): string
    {
        $sheet = $this->xml($zip, 'xl/workbook.xml')->xpath('//*[local-name()="sheet"]')[0] ?? null;
        $id = $sheet ? (string) ($sheet->xpath('@*[local-name()="id"]')[0] ?? '') : '';

        foreach ($this->xml($zip, 'xl/_rels/workbook.xml.rels')->xpath('/*/*[local-name()="Relationship"]') as $relation) {
            if ((string) $relation['Id'] === $id) {
                $target = (string) $relation['Target'];

                return str_starts_with($target, '/') ? ltrim($target, '/') : "xl/{$target}";
            }
        }

        throw new RuntimeException('Fichier Excel illisible.');
    }

    private function xml(ZipArchive $zip, string $name): SimpleXMLElement
    {
        $stat = $zip->statName($name);

        // La taille décompressée est bornée pour éviter les archives piégées
        if ($stat === false || $stat['size'] > self::MAX_XML_SIZE) {
            throw new RuntimeException('Fichier Excel illisible ou trop volumineux.');
        }

        $xml = simplexml_load_string((string) $zip->getFromName($name), SimpleXMLElement::class, LIBXML_NONET | LIBXML_NOERROR);

        if ($xml === false) {
            throw new RuntimeException('Fichier Excel illisible.');
        }

        return $xml;
    }

    // Un texte peut être découpé en plusieurs fragments mis en forme
    private function text(SimpleXMLElement $node): string
    {
        return implode('', array_map('strval', $node->xpath('.//*[local-name()="t" and not(ancestor::*[local-name()="rPh"])]')));
    }

    private function columnIndex(string $reference): int
    {
        $index = 0;

        foreach (str_split(preg_replace('/[^A-Z]/', '', $reference)) as $letter) {
            $index = $index * 26 + ord($letter) - 64;
        }

        return $index - 1;
    }
}
