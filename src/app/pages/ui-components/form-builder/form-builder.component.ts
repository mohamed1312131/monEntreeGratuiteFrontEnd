import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

type FieldType = 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox';

interface FormOption {
  value: string;
  label: string;
}

interface FormFieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  placeholder: string;
  helpText: string;
  required: boolean;
  visible: boolean;
  protected: boolean;
  options?: FormOption[];
}

const DEFAULT_FIELDS: FormFieldDefinition[] = [
  {
    key: 'country',
    label: 'Pays',
    type: 'select',
    placeholder: 'Sélectionnez un pays',
    helpText: 'Déterminé automatiquement par la foire sélectionnée.',
    required: true,
    visible: true,
    protected: true,
    options: [
      { value: 'france', label: 'France' },
      { value: 'belgique', label: 'Belgique' },
      { value: 'suisse', label: 'Suisse' },
      { value: 'luxembourg', label: 'Luxembourg' }
    ]
  },
  {
    key: 'entryType',
    label: 'Je souhaite une entrée pour',
    type: 'select',
    placeholder: 'Sélectionnez une option',
    helpText: '',
    required: true,
    visible: true,
    protected: false,
    options: [
      { value: 'couple', label: 'Couple' },
      { value: 'friend', label: 'Moi et mon ami(e)' },
      { value: 'single', label: 'Moi seulement' }
    ]
  },
  {
    key: 'city', label: 'Ville', type: 'text', placeholder: 'Votre ville', helpText: '',
    required: true, visible: true, protected: false
  },
  {
    key: 'lastName', label: 'Nom', type: 'text', placeholder: 'Votre nom', helpText: '',
    required: true, visible: true, protected: true
  },
  {
    key: 'firstName', label: 'Prénom', type: 'text', placeholder: 'Votre prénom', helpText: '',
    required: true, visible: true, protected: true
  },
  {
    key: 'phone', label: 'Téléphone', type: 'tel', placeholder: '+33 6 12 34 56 78',
    helpText: 'Utilisé pour confirmer la demande d’invitation.', required: true, visible: true, protected: true
  },
  {
    key: 'email', label: 'Adresse e-mail', type: 'email', placeholder: 'vous@exemple.com', helpText: '',
    required: true, visible: true, protected: true
  },
  {
    key: 'ageRange',
    label: 'Tranche d’âge',
    type: 'select',
    placeholder: 'Sélectionnez votre tranche d’âge',
    helpText: '',
    required: true,
    visible: true,
    protected: false,
    options: [
      { value: 'under-35', label: 'Moins de 35 ans' },
      { value: '35-70', label: 'Entre 35 et 70 ans' },
      { value: 'over-70', label: 'Plus de 70 ans' }
    ]
  },
  {
    key: 'visitDate', label: 'Date de la visite', type: 'select', placeholder: 'Choisissez une date',
    helpText: 'Les dates proviendront des horaires configurés pour la foire.', required: true, visible: true,
    protected: true, options: [{ value: 'preview-date', label: 'Samedi 12 septembre 2026' }]
  },
  {
    key: 'visitTime', label: 'Heure de la visite', type: 'select', placeholder: 'Choisissez un créneau',
    helpText: 'Les créneaux dépendront de la date sélectionnée.', required: true, visible: true,
    protected: true, options: [{ value: '10:00', label: '10:00' }, { value: '14:00', label: '14:00' }]
  },
  {
    key: 'interests',
    label: 'Quel est votre principal centre d’intérêt ?',
    type: 'select',
    placeholder: 'Sélectionnez votre centre d’intérêt',
    helpText: 'Les choix peuvent être adaptés à chaque foire.',
    required: true,
    visible: true,
    protected: false,
    options: [
      { value: 'habitat', label: 'Habitat & rénovation' },
      { value: 'garden', label: 'Jardin & aménagement extérieur' },
      { value: 'food', label: 'Gastronomie' }
    ]
  },
  {
    key: 'phoneConsent',
    label: 'J’accepte d’être recontacté(e) par téléphone pour confirmer ma demande.',
    type: 'checkbox', placeholder: '', helpText: '', required: true, visible: true, protected: true
  },
  {
    key: 'partnerConsent',
    label: 'J’accepte que mes coordonnées soient transmises à l’exposant référent de mon secteur.',
    type: 'checkbox', placeholder: '', helpText: 'Consentement optionnel.', required: false, visible: true,
    protected: false
  },
  {
    key: 'marketingConsent',
    label: 'J’accepte de recevoir les offres et actualités par e-mail et SMS.',
    type: 'checkbox', placeholder: '', helpText: 'Consentement optionnel.', required: false, visible: true,
    protected: false
  },
  {
    key: 'termsConsent',
    label: 'J’ai lu et j’accepte les Conditions Générales de Services et d’Utilisation.',
    type: 'checkbox', placeholder: '', helpText: '', required: true, visible: true, protected: true
  }
];

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.scss']
})
export class FormBuilderComponent {
  formTitle = 'Réservez votre entrée gratuite';
  formDescription = 'Complétez vos informations pour recevoir votre invitation.';
  submitButtonLabel = 'Confirmer ma réservation';
  formScope: 'global' | 'fair' = 'global';
  selectedFair = 'foire-paris';
  previewMode: 'desktop' | 'mobile' = 'desktop';
  fields = this.cloneDefaultFields();
  selectedFieldIndex = 0;
  newOptionLabel = '';
  hasLocalChanges = false;

  readonly fairs = [
    { value: 'foire-paris', label: 'Foire de Paris' },
    { value: 'salon-batibouw', label: 'Salon Batibouw' },
    { value: 'foire-libramont', label: 'Foire de Libramont' }
  ];

  readonly fieldLibrary: Array<{ type: FieldType; label: string; icon: string }> = [
    { type: 'text', label: 'Texte court', icon: 'short_text' },
    { type: 'textarea', label: 'Texte long', icon: 'notes' },
    { type: 'email', label: 'E-mail', icon: 'alternate_email' },
    { type: 'tel', label: 'Téléphone', icon: 'phone' },
    { type: 'select', label: 'Liste de choix', icon: 'arrow_drop_down_circle' },
    { type: 'checkbox', label: 'Case à cocher', icon: 'check_box' }
  ];

  constructor(private snackBar: MatSnackBar) {}

  get selectedField(): FormFieldDefinition {
    return this.fields[this.selectedFieldIndex];
  }

  get visibleFields(): FormFieldDefinition[] {
    return this.fields.filter(field => field.visible);
  }

  selectField(index: number): void {
    this.selectedFieldIndex = index;
    this.newOptionLabel = '';
  }

  addField(type: FieldType): void {
    const fieldNumber = this.fields.length + 1;
    const field: FormFieldDefinition = {
      key: `customField${fieldNumber}`,
      label: this.getDefaultLabel(type),
      type,
      placeholder: type === 'checkbox' ? '' : 'Saisissez une valeur',
      helpText: '',
      required: false,
      visible: true,
      protected: false,
      options: type === 'select' ? [{ value: 'option-1', label: 'Option 1' }] : undefined
    };

    this.fields.push(field);
    this.selectedFieldIndex = this.fields.length - 1;
    this.markChanged();
  }

  duplicateSelectedField(): void {
    const copy = JSON.parse(JSON.stringify(this.selectedField)) as FormFieldDefinition;
    copy.key = `${copy.key}Copy${Date.now()}`;
    copy.label = `${copy.label} (copie)`;
    copy.protected = false;
    this.fields.splice(this.selectedFieldIndex + 1, 0, copy);
    this.selectedFieldIndex += 1;
    this.markChanged();
  }

  removeSelectedField(): void {
    if (this.selectedField.protected) {
      this.snackBar.open('Ce champ essentiel ne peut pas être supprimé.', 'Fermer', { duration: 3000 });
      return;
    }

    this.fields.splice(this.selectedFieldIndex, 1);
    this.selectedFieldIndex = Math.max(0, this.selectedFieldIndex - 1);
    this.markChanged();
  }

  moveField(direction: -1 | 1): void {
    const targetIndex = this.selectedFieldIndex + direction;
    if (targetIndex < 0 || targetIndex >= this.fields.length) return;

    const [field] = this.fields.splice(this.selectedFieldIndex, 1);
    this.fields.splice(targetIndex, 0, field);
    this.selectedFieldIndex = targetIndex;
    this.markChanged();
  }

  toggleVisibility(field: FormFieldDefinition, event: MouseEvent): void {
    event.stopPropagation();
    if (field.protected) return;
    field.visible = !field.visible;
    this.markChanged();
  }

  addOption(): void {
    const label = this.newOptionLabel.trim();
    if (!label || !this.selectedField.options) return;

    this.selectedField.options.push({
      value: this.slugify(label),
      label
    });
    this.newOptionLabel = '';
    this.markChanged();
  }

  onFieldTypeChange(): void {
    if (this.selectedField.type === 'select' && !this.selectedField.options) {
      this.selectedField.options = [{ value: 'option-1', label: 'Option 1' }];
    }
    if (this.selectedField.type === 'checkbox') {
      this.selectedField.placeholder = '';
    }
    this.markChanged();
  }

  removeOption(index: number): void {
    this.selectedField.options?.splice(index, 1);
    this.markChanged();
  }

  resetPrototype(): void {
    this.fields = this.cloneDefaultFields();
    this.selectedFieldIndex = 0;
    this.formTitle = 'Réservez votre entrée gratuite';
    this.formDescription = 'Complétez vos informations pour recevoir votre invitation.';
    this.submitButtonLabel = 'Confirmer ma réservation';
    this.hasLocalChanges = false;
    this.snackBar.open('Prototype réinitialisé localement.', 'Fermer', { duration: 2500 });
  }

  showStaticNotice(action: string): void {
    this.snackBar.open(
      `${action} simulé : aucun changement n’est envoyé au serveur dans cette version statique.`,
      'Compris',
      { duration: 4500 }
    );
  }

  markChanged(): void {
    this.hasLocalChanges = true;
  }

  getFieldIcon(type: FieldType): string {
    return this.fieldLibrary.find(item => item.type === type)?.icon || 'input';
  }

  trackByKey(_index: number, field: FormFieldDefinition): string {
    return field.key;
  }

  private cloneDefaultFields(): FormFieldDefinition[] {
    return JSON.parse(JSON.stringify(DEFAULT_FIELDS)) as FormFieldDefinition[];
  }

  private getDefaultLabel(type: FieldType): string {
    const labels: Record<FieldType, string> = {
      text: 'Nouveau champ texte',
      textarea: 'Nouvelle question',
      email: 'Adresse e-mail',
      tel: 'Numéro de téléphone',
      select: 'Nouvelle liste de choix',
      checkbox: 'Nouvelle case à cocher'
    };
    return labels[type];
  }

  private slugify(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
