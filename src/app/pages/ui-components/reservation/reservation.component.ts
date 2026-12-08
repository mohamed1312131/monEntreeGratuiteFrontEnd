import { Component, OnInit, ViewChild, AfterViewInit, TemplateRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReservationService, ReservationData } from '../../../services/reservation.service';
import { ExcelExportService } from '../../../services/excel-export.service';

interface DateRange {
  startDate: string;
  endDate: string;
}

interface Reservation {
  id: number;
  foireId: number;
  country: string;
  selectedDate?: string;
  selectedTime?: string;
  reservationDate: string;
  foireDateRanges: DateRange[];
  foireName: string;
  name: string;
  city: string;
  email: string;
  phone: string;
  ipAddress?: string;
  interests?: string;
  vipProjectDescription?: string | null;
  phoneContactConsent?: boolean | null;
  partnerDataSharingConsent?: boolean | null;
  marketingConsent?: boolean | null;
  termsAccepted?: boolean | null;
  consentCapturedAt?: string;
  termsVersion?: string;
  privacyPolicyVersion?: string;
  ageCategory: string;
  status: string;
  createdAt: string;
}

@Component({
  selector: 'app-reservation',
  templateUrl: './reservation.component.html',
  styleUrls: ['./reservation.component.scss']
})
export class ReservationComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = [
    'select', 'id', 'country', 'foireName', 'selectedDate', 'selectedTime',
    'name', 'city', 'email', 'phone', 'ipAddress', 'interests', 'vipProject', 'consents', 'ageCategory', 'createdAt', 'status', 'actions'
  ];

  dataSource: MatTableDataSource<Reservation>;
  selection = new SelectionModel<Reservation>(true, []);
  reservationCount: number = 0;
  pageSizeOptions: number[] = [5, 10, 25, 50, 100];
  pageSize: number = 10;
  // All statuses are shown on first open. The toggle remains available for later use.
  showCompleted: boolean = true;
  
  // Filters
  selectedStatus: string[] = [];
  selectedFoireId: number | null = null;
  uniqueFoires: Array<{ id: number; name: string }> = [];
  selectedInterest: string | null = null;
  vipFilter: 'all' | 'with' | 'without' = 'all';
  interestFilterOptions: Array<{ value: string; label: string }> = [];
  vipRequestCount = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('detailsDialog') detailsDialog!: TemplateRef<{ $implicit: Reservation }>;

  private allReservations: Reservation[] = [];
  private reservationRequestId = 0;
  isLoading = false;

  // Old static mock data (kept for reference)
  private mockReservations: Reservation[] = [
    {
      id: 1,
      foireId: 0,
      country: 'FR',
      reservationDate: '2024-12-01',
      foireDateRanges: [{startDate: '2025-02-22', endDate: '2025-02-25'}],
      foireName: 'Salon de l\'Agriculture',
      name: 'Jean Dupont',
      city: 'Paris',
      email: 'jean.dupont@email.com',
      phone: '+33 6 12 34 56 78',
      ageCategory: 'ENTRE',
      status: 'CONFIRMED',
      createdAt: '2024-12-01T10:00:00'
    },
    {
      id: 2,
      foireId: 0,
      country: 'FR',
      reservationDate: '2024-12-02',
      foireDateRanges: [{startDate: '2025-04-28', endDate: '2025-05-02'}],
      foireName: 'Foire de Paris',
      name: 'Marie Martin',
      city: 'Lyon',
      email: 'marie.martin@email.com',
      phone: '+33 6 23 45 67 89',
      ageCategory: 'MOINS',
      status: 'PENDING',
      createdAt: '2024-12-02T14:30:00'
    },
    {
      id: 3,
      foireId: 0,
      country: 'BL',
      reservationDate: '2024-12-03',
      foireDateRanges: [{startDate: '2025-03-15', endDate: '2025-03-18'}],
      foireName: 'Foire de Bruxelles',
      name: 'Pierre Dubois',
      city: 'Bruxelles',
      email: 'pierre.dubois@email.com',
      phone: '+32 4 12 34 56 78',
      ageCategory: 'PLUS',
      status: 'CONFIRMED',
      createdAt: '2024-12-03T09:15:00'
    },
    {
      id: 4,
      foireId: 0,
      country: 'FR',
      reservationDate: '2024-12-04',
      foireDateRanges: [{startDate: '2025-10-28', endDate: '2025-11-01'}],
      foireName: 'Salon du Chocolat',
      name: 'Sophie Laurent',
      city: 'Marseille',
      email: 'sophie.laurent@email.com',
      phone: '+33 6 34 56 78 90',
      ageCategory: 'ENTRE',
      status: 'COMPLETED',
      createdAt: '2024-12-04T16:45:00'
    },
    {
      id: 5,
      foireId: 0,
      country: 'SU',
      reservationDate: '2024-12-05',
      foireDateRanges: [{startDate: '2025-06-10', endDate: '2025-06-14'}],
      foireName: 'Foire de Genève',
      name: 'Luc Bernard',
      city: 'Genève',
      email: 'luc.bernard@email.com',
      phone: '+41 22 123 45 67',
      ageCategory: 'MOINS',
      status: 'PENDING',
      createdAt: '2024-12-05T11:20:00'
    },
    {
      id: 6,
      foireId: 0,
      country: 'FR',
      reservationDate: '2024-12-06',
      foireDateRanges: [{startDate: '2025-02-22', endDate: '2025-02-25'}],
      foireName: 'Salon de l\'Agriculture',
      name: 'Claire Petit',
      city: 'Toulouse',
      email: 'claire.petit@email.com',
      phone: '+33 6 45 67 89 01',
      ageCategory: 'PLUS',
      status: 'BLOCKED',
      createdAt: '2024-12-06T13:10:00'
    },
    {
      id: 7,
      foireId: 0,
      country: 'BL',
      reservationDate: '2024-12-07',
      foireDateRanges: [{startDate: '2025-05-20', endDate: '2025-05-23'}],
      foireName: 'Salon du Livre Bruxelles',
      name: 'Thomas Moreau',
      city: 'Liège',
      email: 'thomas.moreau@email.com',
      phone: '+32 4 23 45 67 89',
      ageCategory: 'ENTRE',
      status: 'CONFIRMED',
      createdAt: '2024-12-07T15:55:00'
    }
  ];

  constructor(
    private snackBar: MatSnackBar,
    private reservationService: ReservationService,
    private excelExportService: ExcelExportService,
    private dialog: MatDialog
  ) {
    this.dataSource = new MatTableDataSource(this.allReservations);
  }

  ngOnInit(): void {
    this.loadReservationsFromBackend();
  }
  
  extractUniqueFoires(): void {
    const foires = new Map<number, string>();
    this.allReservations.forEach(reservation => {
      foires.set(reservation.foireId, reservation.foireName);
    });
    this.uniqueFoires = Array.from(foires, ([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Interest filter choices come from the loaded data, so legacy and current interests both appear. */
  private extractInterestFilterOptions(): void {
    const keys = new Set<string>();
    this.allReservations.forEach(r => this.parseInterests(r.interests).forEach(key => keys.add(key)));
    this.interestFilterOptions = Array.from(keys)
      .map(value => ({ value, label: this.getInterestLabel(value) }))
      .sort((a, b) => a.label.localeCompare(b.label));
    if (this.selectedInterest && !keys.has(this.selectedInterest)) {
      this.selectedInterest = null;
    }
  }

  hasVipRequest(reservation: Reservation): boolean {
    return !!reservation.vipProjectDescription && reservation.vipProjectDescription.trim().length > 0;
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadReservationsFromBackend(): void {
    const requestId = ++this.reservationRequestId;
    this.isLoading = true;
    this.reservationService.getAllReservations(this.selectedFoireId).subscribe({
      next: (data: ReservationData[]) => {
        // Ignore a response for a fair that was changed while the request was in flight.
        if (requestId !== this.reservationRequestId) {
          return;
        }

        this.allReservations = data.map(r => ({
          id: r.id,
          foireId: r.foireId,
          country: r.country,
          selectedDate: r.selectedDate,
          selectedTime: r.selectedTime,
          reservationDate: r.reservationDate,
          foireDateRanges: r.foireDateRanges || [],
          foireName: r.foireName,
          name: r.name,
          city: r.city,
          email: r.email,
          phone: r.phone,
          ipAddress: r.ipAddress,
          interests: r.interests,
          vipProjectDescription: r.vipProjectDescription,
          phoneContactConsent: r.phoneContactConsent,
          partnerDataSharingConsent: r.partnerDataSharingConsent,
          marketingConsent: r.marketingConsent,
          termsAccepted: r.termsAccepted,
          consentCapturedAt: r.consentCapturedAt,
          termsVersion: r.termsVersion,
          privacyPolicyVersion: r.privacyPolicyVersion,
          ageCategory: r.ageCategory,
          createdAt: r.createdAt,
          status: r.status
        }));
        this.extractInterestFilterOptions();
        this.loadReservations();
        // The fair list must continue to contain every fair when a single fair is selected.
        if (this.selectedFoireId === null) {
          this.extractUniqueFoires();
        }
        this.applyAllFilters();
        this.isLoading = false;
      },
      error: (error) => {
        if (requestId !== this.reservationRequestId) {
          return;
        }

        console.error('Error loading reservations:', error);
        this.showSnackBar('Erreur lors du chargement des réservations', 'error');
        this.isLoading = false;
      }
    });
  }

  loadReservations(): void {
    if (this.showCompleted) {
      this.dataSource.data = this.allReservations;
    } else {
      this.dataSource.data = this.allReservations.filter(r => r.status !== 'COMPLETED');
    }
    this.reservationCount = this.dataSource.data.length;
  }

  toggleShowCompleted(): void {
    this.showCompleted = !this.showCompleted;
    this.selection.clear();
    this.loadReservations();
    this.applyAllFilters();
  }

  private searchText = '';

  applyFilter(event: Event): void {
    this.searchText = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.selection.clear();
    this.applyAllFilters();
  }
  
  applyFilters(): void {
    this.selection.clear();
    this.applyAllFilters();
  }

  onFoireChange(): void {
    // A selection always belongs to one export scope; do not carry it to another fair.
    this.selection.clear();
    this.loadReservationsFromBackend();
  }
  
  private applyAllFilters(): void {
    // Set up custom filter predicate that considers all filters
    this.dataSource.filterPredicate = (data: Reservation) => {
      // Text search filter
      const matchesSearch = !this.searchText || 
        data.name.toLowerCase().includes(this.searchText) ||
        data.email.toLowerCase().includes(this.searchText) ||
        data.city.toLowerCase().includes(this.searchText) ||
        data.foireName.toLowerCase().includes(this.searchText) ||
        (data.ipAddress || '').toLowerCase().includes(this.searchText) ||
        (data.vipProjectDescription || '').toLowerCase().includes(this.searchText) ||
        data.id.toString().includes(this.searchText);
      
      // Status filter
      const matchesStatus = this.selectedStatus.length === 0 || 
        this.selectedStatus.includes(data.status);
      
      // Fair filtering is performed by the API. This guard keeps the table scoped
      // correctly even if a stale response reaches the browser.
      const matchesFoire = this.selectedFoireId === null ||
        data.foireId === this.selectedFoireId;
      
      const matchesInterest = !this.selectedInterest ||
        this.parseInterests(data.interests).includes(this.selectedInterest);

      const matchesVip = this.vipFilter === 'all' ||
        (this.vipFilter === 'with') === this.hasVipRequest(data);

      return matchesSearch && matchesStatus && matchesFoire && matchesInterest && matchesVip;
    };
    
    // Trigger filter by setting a unique value each time
    this.dataSource.filter = Math.random().toString();
    this.reservationCount = this.dataSource.filteredData.length;
    this.vipRequestCount = this.dataSource.filteredData.filter(r => this.hasVipRequest(r)).length;
    
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
  
  viewDetails(reservation: Reservation): void {
    this.dialog.open(this.detailsDialog, {
      data: reservation,
      width: '640px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false
    });
  }

  exportToExcel(): void {
    // Export only rows in the current table scope, never a row selected before a filter changed.
    const selectedReservations = this.dataSource.filteredData
      .filter(reservation => this.selection.isSelected(reservation));
    
    if (selectedReservations.length === 0) {
      this.showSnackBar('Veuillez sélectionner au moins une réservation à exporter', 'error');
      return;
    }

    this.excelExportService.exportReservations(selectedReservations);
    this.showSnackBar(`${selectedReservations.length} réservation(s) exportée(s) avec succès`, 'success');
    this.selection.clear();
  }

  isAllSelected(): boolean {
    const visibleReservations = this.dataSource.filteredData;
    return visibleReservations.length > 0 &&
      visibleReservations.every(reservation => this.selection.isSelected(reservation));
  }

  toggleAllRows(): void {
    const visibleReservations = this.dataSource.filteredData;
    if (this.isAllSelected()) {
      this.selection.deselect(...visibleReservations);
      return;
    }
    this.selection.select(...visibleReservations);
  }

  updateReservationStatus(id: number, status: string): void {
    const reservation = this.allReservations.find(r => r.id === id);
    if (reservation && reservation.status !== 'COMPLETED') {
      this.reservationService.updateReservationStatus(id, status).subscribe({
        next: (updated) => {
          reservation.status = updated.status;
          this.dataSource._updateChangeSubscription();
          this.showSnackBar(`Réservation ${id} mise à jour: ${this.getStatusLabel(status)}`, 'success');
        },
        error: (error) => {
          console.error('Error updating reservation status:', error);
          this.showSnackBar('Erreur lors de la mise à jour', 'error');
        }
      });
    }
  }

  updateReservationsStatus(status: string): void {
    const hasCompleted = this.selection.selected.some(r => r.status === 'COMPLETED');
    if (hasCompleted) {
      this.showSnackBar('Impossible de modifier les réservations terminées', 'error');
      return;
    }

    const ids = this.selection.selected.map(r => r.id);
    this.reservationService.updateReservationsStatus(ids, status).subscribe({
      next: (updated) => {
        this.selection.selected.forEach(reservation => {
          const updatedRes = updated.find(u => u.id === reservation.id);
          if (updatedRes) {
            reservation.status = updatedRes.status;
          }
        });
        this.dataSource._updateChangeSubscription();
        this.showSnackBar(`${this.selection.selected.length} réservations mises à jour`, 'success');
        this.selection.clear();
      },
      error: (error) => {
        console.error('Error updating reservations status:', error);
        this.showSnackBar('Erreur lors de la mise à jour', 'error');
      }
    });
  }

  deleteReservation(id: number, foireName: string): void {
    if (confirm(`Supprimer la réservation ${id} pour ${foireName}?`)) {
      this.reservationService.deleteReservation(id).subscribe({
        next: () => {
          const index = this.allReservations.findIndex(r => r.id === id);
          if (index > -1) {
            this.allReservations.splice(index, 1);
            this.loadReservations();
            this.showSnackBar(`Réservation ${id} supprimée`, 'success');
          }
        },
        error: (error) => {
          console.error('Error deleting reservation:', error);
          this.showSnackBar('Erreur lors de la suppression', 'error');
        }
      });
    }
  }

  sendConfirmationEmail(id: number): void {
    this.reservationService.sendConfirmationEmail(id).subscribe({
      next: () => {
        this.showSnackBar(`Email de confirmation envoyé pour la réservation ${id}`, 'success');
      },
      error: (error) => {
        console.error('Error sending confirmation email:', error);
        this.showSnackBar('Erreur lors de l\'envoi de l\'email', 'error');
      }
    });
  }

  sendConfirmationEmails(): void {
    const hasCompleted = this.selection.selected.some(r => r.status === 'COMPLETED');
    if (hasCompleted) {
      this.showSnackBar('Impossible d\'envoyer des emails pour les réservations terminées', 'error');
      return;
    }

    const ids = this.selection.selected.map(r => r.id);
    this.reservationService.sendConfirmationEmails(ids).subscribe({
      next: () => {
        this.showSnackBar(`${this.selection.selected.length} emails de confirmation envoyés`, 'success');
        this.selection.clear();
      },
      error: (error) => {
        console.error('Error sending confirmation emails:', error);
        this.showSnackBar('Erreur lors de l\'envoi des emails', 'error');
      }
    });
  }

  getCountryImage(countryCode: string): string {
    const images: { [key: string]: string } = {
      'BE': 'assets/images/flags/Belgium.png',
      'FR': 'assets/images/flags/France.png',
      'CH': 'assets/images/flags/Switzerland.png'
    };
    return images[countryCode] || '';
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'CONFIRMED': 'status-confirmed',
      'COMPLETED': 'status-completed',
      'BLOCKED': 'status-blocked'
    };
    return classes[status] || '';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'PENDING': 'En attente',
      'CONFIRMED': 'Confirmée',
      'COMPLETED': 'Terminée',
      'BLOCKED': 'Bloquée'
    };
    return labels[status] || status;
  }

  getAgeLabel(ageCategory: string): string {
    const labels: { [key: string]: string } = {
      'MOINS': 'moins de 35ans',
      'ENTRE': 'entre 35 et 70 ans',
      'PLUS': 'plus de 70 ans'
    };
    return labels[ageCategory] || ageCategory;
  }

  formatFoireDateRanges(dateRanges: DateRange[]): string {
    if (!dateRanges || dateRanges.length === 0) {
      return 'N/A';
    }
    return dateRanges.map(range => `${range.startDate} - ${range.endDate}`).join(', ');
  }

  parseInterests(interestsJson: string | undefined): string[] {
    if (!interestsJson) return [];
    try {
      const parsed = JSON.parse(interestsJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  getInterestLabel(interestValue: string): string {
    const labels: { [key: string]: string } = {
      'habitat_construction': '🏠 Habitat & Construction',
      'amenagement_interieur': '🛁 Aménagement Intérieur',
      'exterieurs_jardin': '🌱 Extérieurs & Jardin',
      'energies_confort': '🔥 Énergies & Confort',
      'gastronomie_terroir': '🍷 Gastronomie & Terroir',
      'loisirs_bien_etre': '🚲 Loisirs & Bien-être',
      'piscine_spa_exterieur': '🌊 Piscine, Spa & Aménagement Extérieur',
      'renovation_menuiserie_isolation': '🏠 Rénovation, Menuiserie & Isolation',
      'cuisine_bain_design': '🍳 Cuisine, Bain & Design Intérieur',
      'energies_renouvelables_chauffage': '☀️ Énergies Renouvelables & Chauffage',
      'mobilite_vehicules_loisirs': '🚗 Mobilité & Véhicules de Loisirs',
      'visite_simple': '❌ Visite simple',
      'equipement_cuisine_gastronomie': '🍳 Équipement de cuisine & Gastronomie',
      'amenagement_exterieur_mobilier': '🏡 Aménagement extérieur & Mobilier',
      'parcs_jardins_espaces_verts': '🌳 Parcs, Jardins & Espaces verts',
      'visite_generale_culture_rurale': '🌾 Visite générale & Culture rurale',
      'habitat_ameublement_renovation': '🏡 Habitat, Ameublement & Rénovation',
      'amenagement_exterieur_mobilier_jardin': '🔥 Aménagement extérieur & Mobilier de jardin',
      'jardins_paysagisme_espaces_verts': '🌳 Jardins, Paysagisme & Espaces verts',
      'mobilites_auto_moto': '🚗 Mobilités & Auto-Moto',
      'artisanat_monde_decoration': '🏺 Artisanat du monde & Décoration',
      'village_international_culture': '🌍 Village International & Culture',
      'visite_generale_ambiance_foire': '🌾 Visite générale & Ambiance foire',
      'construction_gros_oeuvre': '🏗️ Construction & Gros œuvre',
      'renovation_toiture': '🏠 Rénovation & Toiture',
      'chassis_isolation': '🪟 Châssis & Isolation',
      'energie_solaire_chauffage': '☀️ Énergie solaire & Chauffage',
      'cuisine_amenagement_interieur': '🛋️ Cuisine & Aménagement intérieur',
      'jardin_exterieur': '🌿 Jardin & Extérieur',
      'aides_primes_renovation': '💰 Aides & Primes rénovation',
      'inspiration_decouverte': '💡 Inspiration & Découverte'
    };
    return labels[interestValue] || interestValue;
  }

  formatInterests(interestsJson: string | undefined): string {
    const interests = this.parseInterests(interestsJson);
    if (interests.length === 0) return 'Aucun';
    return interests.map(i => this.getInterestLabel(i)).join(', ');
  }

  formatConsentStatus(value: boolean | null | undefined): string {
    if (value === true) return 'Oui';
    if (value === false) return 'Non';
    return 'Non renseigné';
  }

  getConsentClass(value: boolean | null | undefined): string {
    if (value === true) return 'consent-accepted';
    if (value === false) return 'consent-declined';
    return 'consent-unknown';
  }

  formatConsentSummary(reservation: Reservation): string {
    return [
      `Contact téléphonique : ${this.formatConsentStatus(reservation.phoneContactConsent)}`,
      `Partage avec l'exposant : ${this.formatConsentStatus(reservation.partnerDataSharingConsent)}`,
      `Marketing : ${this.formatConsentStatus(reservation.marketingConsent)}`,
      `Conditions générales : ${this.formatConsentStatus(reservation.termsAccepted)}`
    ].join('\n');
  }

  showSnackBar(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: type === 'success' ? 'snack-bar-success' : 'snack-bar-error'
    });
  }
}
