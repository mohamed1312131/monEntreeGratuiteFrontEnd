import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

@Injectable({
  providedIn: 'root'
})
export class ExcelExportService {

  constructor() { }

  /**
   * Export data to Excel file
   * @param data Array of objects to export
   * @param fileName Name of the Excel file (without extension)
   * @param sheetName Name of the worksheet
   */
  exportToExcel(data: any[], fileName: string, sheetName: string = 'Sheet1'): void {
    // Create a new workbook
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    
    // Convert data to worksheet
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }

  /**
   * Export reservations to Excel with formatted columns
   */
  exportReservations(reservations: any[]): void {
    const ageLabels: { [key: string]: string } = {
      'MOINS': 'moins de 35ans',
      'ENTRE': 'entre 35 et 70 ans',
      'PLUS': 'plus de 70 ans'
    };

    const interestLabels: { [key: string]: string } = {
      'habitat_construction': 'Habitat & Construction',
      'amenagement_interieur': 'Aménagement Intérieur',
      'exterieurs_jardin': 'Extérieurs & Jardin',
      'energies_confort': 'Énergies & Confort',
      'gastronomie_terroir': 'Gastronomie & Terroir',
      'loisirs_bien_etre': 'Loisirs & Bien-être',
      'piscine_spa_exterieur': 'Piscine, Spa & Aménagement Extérieur',
      'renovation_menuiserie_isolation': 'Rénovation, Menuiserie & Isolation',
      'cuisine_bain_design': 'Cuisine, Bain & Design Intérieur',
      'energies_renouvelables_chauffage': 'Énergies Renouvelables & Chauffage',
      'mobilite_vehicules_loisirs': 'Mobilité & Véhicules de Loisirs',
      'visite_simple': 'Visite simple',
      'equipement_cuisine_gastronomie': 'Équipement de cuisine & Gastronomie',
      'amenagement_exterieur_mobilier': 'Aménagement extérieur & Mobilier',
      'parcs_jardins_espaces_verts': 'Parcs, Jardins & Espaces verts',
      'visite_generale_culture_rurale': 'Visite générale & Culture rurale',
      'habitat_ameublement_renovation': 'Habitat, Ameublement & Rénovation',
      'amenagement_exterieur_mobilier_jardin': 'Aménagement extérieur & Mobilier de jardin',
      'jardins_paysagisme_espaces_verts': 'Jardins, Paysagisme & Espaces verts',
      'mobilites_auto_moto': 'Mobilités & Auto-Moto',
      'artisanat_monde_decoration': 'Artisanat du monde & Décoration',
      'village_international_culture': 'Village International & Culture',
      'visite_generale_ambiance_foire': 'Visite générale & Ambiance foire',
      'construction_gros_oeuvre': 'Construction & Gros œuvre',
      'renovation_toiture': 'Rénovation & Toiture',
      'chassis_isolation': 'Châssis & Isolation',
      'energie_solaire_chauffage': 'Énergie solaire & Chauffage',
      'cuisine_amenagement_interieur': 'Cuisine & Aménagement intérieur',
      'jardin_exterieur': 'Jardin & Extérieur',
      'aides_primes_renovation': 'Aides & Primes rénovation',
      'inspiration_decouverte': 'Inspiration & Découverte'
    };

    const formattedData = reservations.map(r => ({
      'ID': r.id,
      'Pays': r.country,
      'Nom Foire': r.foireName,
      'Date Foire Sélectionnée': r.selectedDate || 'N/A',
      'Heure Foire Sélectionnée': r.selectedTime || 'N/A',
      'Date Réservation': r.reservationDate,
      'Heure Réservation': this.extractTime(r.createdAt),
      'Nom': r.name,
      'Ville': r.city,
      'Email': r.email,
      'Téléphone': r.phone,
      'Adresse IP': r.ipAddress || 'N/A',
      'Intérêts': this.formatInterestsForExport(r.interests, interestLabels),
      'Projet RDV VIP': r.vipProjectDescription || '',
      'Consentement contact téléphonique': this.formatConsentForExport(r.phoneContactConsent),
      'Consentement partage avec l\'exposant': this.formatConsentForExport(r.partnerDataSharingConsent),
      'Consentement marketing e-mail/SMS': this.formatConsentForExport(r.marketingConsent),
      'Conditions Générales acceptées': this.formatConsentForExport(r.termsAccepted),
      'Consentements recueillis le': this.formatConsentDateForExport(r.consentCapturedAt),
      'Version Conditions Générales': r.termsVersion || 'Non renseigné',
      'Version Politique de confidentialité': r.privacyPolicyVersion || 'Non renseigné',
      'Catégorie Âge': ageLabels[r.ageCategory] || r.ageCategory,
      'Statut': r.status
    }));

    this.exportToExcel(formattedData, `Reservations_${this.getDateString()}`, 'Réservations');
  }

  private formatInterestsForExport(interestsJson: string | undefined, labels: { [key: string]: string }): string {
    if (!interestsJson) return 'Aucun';
    
    try {
      const interests = JSON.parse(interestsJson);
      if (!Array.isArray(interests) || interests.length === 0) return 'Aucun';
      
      return interests.map(interest => labels[interest] || interest).join('; ');
    } catch (e) {
      return 'Aucun';
    }
  }

  private formatConsentForExport(value: boolean | null | undefined): string {
    if (value === true) return 'Oui';
    if (value === false) return 'Non';
    return 'Non renseigné';
  }

  private formatConsentDateForExport(value: string | undefined): string {
    if (!value) return 'Non renseigné';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString('fr-FR');
  }

  private extractTime(dateString: string): string {
    if (!dateString) return '';
    // Check if it's a full ISO string or just date
    if (dateString.includes('T')) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
    return '';
  }

  /**
   * Format date ranges for display
   */
  private formatDateRanges(dateRanges: any[]): string {
    if (!dateRanges || dateRanges.length === 0) {
      return 'N/A';
    }
    return dateRanges.map(range => `${range.startDate} - ${range.endDate}`).join(', ');
  }

  /**
   * Export exposant requests to Excel with formatted columns
   */
  exportExposantRequests(requests: any[]): void {
    const formattedData = requests.map(r => ({
      'ID': r.id,
      'Date': r.createdAt,
      'Établissement': r.nomEtablissement,
      'Secteur': r.secteurActivite,
      'Description': r.description || '',
      'Civilité': r.civilite,
      'Contact': r.nomPrenom,
      'Email': r.email,
      'Téléphone': r.telephone,
      'Statut': r.status
    }));

    this.exportToExcel(formattedData, `Demandes_Exposants_${this.getDateString()}`, 'Demandes Exposants');
  }

  /**
   * Get current date string for file naming
   */
  private getDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}${month}${day}_${hours}${minutes}`;
  }
}
