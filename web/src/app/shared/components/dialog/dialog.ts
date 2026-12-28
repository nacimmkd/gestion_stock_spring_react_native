import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

let nextDialogId = 0;

@Component({
  selector: 'confirm-dialog',
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class Dialog {
  private readonly id = ++nextDialogId;
  readonly titleId = `dialog-title-${this.id}`;
  readonly messageId = `dialog-message-${this.id}`;

  visible = input<boolean>(false);
  title = input<string>('');
  message = input<string>('');
  confirmLabel = input<string>('OK');
  cancelLabel = input<string>('Annuler');
  destructive = input<boolean>(false);

  confirm = output<void>();
  cancel = output<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onEscape(): void {
    if (this.visible()) {
      this.onCancel();
    }
  }
}
