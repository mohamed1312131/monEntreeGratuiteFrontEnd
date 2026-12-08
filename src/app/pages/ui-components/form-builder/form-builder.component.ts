import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

type InputType = 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'checkboxGroup';

interface FormChoice {
  id: number;
  label: string;
}

interface SimpleFormField {
  id: number;
  label: string;
  type: InputType;
  required: boolean;
  choices: FormChoice[];
}

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.scss']
})
export class FormBuilderComponent {
  private nextFieldId = 100;
  private nextChoiceId = 1000;

  formName = 'Formulaire de réservation';
  fields: SimpleFormField[] = [
    this.createField('Pays', 'select', true, ['France', 'Belgique', 'Suisse', 'Luxembourg']),
    this.createField('Je souhaite une entrée pour', 'select', true, ['Couple', 'Moi seulement']),
    this.createField('Ville', 'text', true),
    this.createField('Nom', 'text', true),
    this.createField('Prénom', 'text', true),
    this.createField('Téléphone', 'tel', true),
    this.createField('Adresse e-mail', 'email', true),
    this.createField('Tranche d’âge', 'select', true, ['Moins de 35 ans', 'Entre 35 et 70 ans', 'Plus de 70 ans']),
    this.createField('Date de la visite', 'select', true, ['Les dates disponibles de la foire']),
    this.createField('Heure de la visite', 'select', true, ['Les créneaux disponibles de la foire']),
    this.createField('Quel est votre principal centre d’intérêt à la Foire ?', 'select', true, [
      '🏗️ Construction & Gros œuvre',
      '🏠 Rénovation & Toiture',
      '🪟 Châssis & Isolation',
      '☀️ Énergie solaire & Chauffage',
      '🛋️ Cuisine & Aménagement intérieur',
      '🌿 Jardin & Extérieur',
      '💰 Aides & Primes rénovation',
      '💡 Inspiration & Découverte'
    ]),
    this.createField('Je souhaite réserver un rendez-vous VIP privilégié sur le stand pour mon projet (Décrivez brièvement votre projet)', 'textarea', false),
    this.createField('J’accepte d’être recontacté(e) par téléphone pour confirmer ma demande.', 'checkbox', true),
    this.createField('J’accepte que mes coordonnées soient transmises à l’exposant référent.', 'checkbox', false),
    this.createField('J’accepte de recevoir les offres et actualités par e-mail et SMS.', 'checkbox', false),
    this.createField('J’ai lu et j’accepte les Conditions Générales de Services et d’Utilisation.', 'checkbox', true)
  ];

  readonly inputTypes: Array<{ value: InputType; label: string }> = [
    { value: 'text', label: 'Texte court' },
    { value: 'textarea', label: 'Texte long' },
    { value: 'email', label: 'Adresse e-mail' },
    { value: 'tel', label: 'Numéro de téléphone' },
    { value: 'select', label: 'Liste déroulante' },
    { value: 'checkbox', label: 'Une case à cocher' },
    { value: 'checkboxGroup', label: 'Plusieurs cases à cocher' }
  ];

  constructor(private snackBar: MatSnackBar) {}

  addField(): void {
    this.fields.push(this.createField('Nouvelle question', 'text', false));
    setTimeout(() => {
      document.getElementById(`field-${this.fields.length - 1}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    });
  }

  removeField(index: number): void {
    if (this.fields.length === 1) {
      this.snackBar.open('Le formulaire doit contenir au moins un champ.', 'Fermer', { duration: 3000 });
      return;
    }
    this.fields.splice(index, 1);
  }

  moveField(index: number, direction: -1 | 1): void {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= this.fields.length) return;

    const [field] = this.fields.splice(index, 1);
    this.fields.splice(newIndex, 0, field);
  }

  onTypeChange(field: SimpleFormField): void {
    if (this.usesChoices(field) && field.choices.length === 0) {
      field.choices.push(this.createChoice('Nouveau choix'));
    }
  }

  addChoice(field: SimpleFormField): void {
    field.choices.push(this.createChoice(`Choix ${field.choices.length + 1}`));
  }

  removeChoice(field: SimpleFormField, choiceIndex: number): void {
    if (field.choices.length === 1) {
      this.snackBar.open('Ajoutez un autre choix avant de supprimer celui-ci.', 'Fermer', { duration: 3000 });
      return;
    }
    field.choices.splice(choiceIndex, 1);
  }

  usesChoices(field: SimpleFormField): boolean {
    return field.type === 'select' || field.type === 'checkboxGroup';
  }

  savePrototype(): void {
    this.snackBar.open(
      'Prototype uniquement : rien n’est encore enregistré dans le serveur.',
      'Compris',
      { duration: 4500 }
    );
  }

  trackByFieldId(_index: number, field: SimpleFormField): number {
    return field.id;
  }

  trackByChoiceId(_index: number, choice: FormChoice): number {
    return choice.id;
  }

  private createField(
    label: string,
    type: InputType,
    required: boolean,
    choiceLabels: string[] = []
  ): SimpleFormField {
    return {
      id: this.nextFieldId++,
      label,
      type,
      required,
      choices: choiceLabels.map(choiceLabel => this.createChoice(choiceLabel))
    };
  }

  private createChoice(label: string): FormChoice {
    return { id: this.nextChoiceId++, label };
  }
}
