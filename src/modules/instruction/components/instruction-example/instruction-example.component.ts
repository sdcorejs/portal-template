import { SdSegmentedComponent } from '@sdcorejs/angular/forms/segmented';
import { SdButton } from '@sdcorejs/angular/components/button';
import { SdCodeEditor, type CodeLanguage } from '@sdcorejs/angular/components/code-editor';
import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal, Type } from '@angular/core';

@Component({
  selector: 'app-instruction-example',
  imports: [NgComponentOutlet, SdSegmentedComponent, SdButton, SdCodeEditor],
  template: `
    <div class="toolbar">
      <sd-segmented
        type="outline"
        size="sm"
        ariaLabel="Nội dung ví dụ"
        [items]="modes"
        [model]="tab()"
        (modelChange)="tab.set($event === 'code' ? 'code' : 'preview')" />
      <sd-button type="text" size="sm" prefixIcon="restart_alt" [title]="isConfig() ? 'Bỏ thay đổi' : 'Đặt lại ví dụ'" (click)="reset()" />
    </div>
    <p>{{ isConfig() && tab() === 'code' ? 'Đoạn mã này lưu lựa chọn sidebar V2. Portal đọc lại cấu hình khi tải trang.' : exercise() }}</p>
    <div [hidden]="tab() !== 'preview'" [class.preview]="!isConfig()" data-testid="instruction-demo">
      @for (key of generation(); track key) {
        <ng-container *ngComponentOutlet="demo()" />
      }
    </div>
    @if (tab() === 'code') {
      <sd-code-editor [model]="code()" [language]="language()" viewed maxHeight="300px" />
      <span class="cdk-visually-hidden">{{ code() }}</span>
    }
    @if (!isConfig()) {
      <p class="expected"><strong>Kết quả mong đợi</strong> · {{ expected() }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    p {
      line-height: 1.6;
      margin: 12px 0 18px;
      color: #50647a;
    }
    .preview {
      border: 1px solid #dfe7f0;
      border-radius: 8px;
      padding: 20px;
      background: #f8fafc;
    }
    .expected {
      border-left: 3px solid #168264;
      padding-left: 12px;
      margin-bottom: 0;
    }
    @media (max-width: 600px) {
      .preview {
        padding: 12px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstructionExampleComponent {
  readonly demo = input.required<Type<unknown>>();
  readonly code = input.required<string>();
  readonly exercise = input.required<string>();
  readonly expected = input.required<string>();
  readonly tab = signal<'preview' | 'code'>('preview');
  readonly generation = signal([0]);
  readonly isConfig = input(false);
  readonly language = input<CodeLanguage>('typescript');
  readonly modes = [
    { value: 'preview', label: 'Tương tác', prefixIcon: 'touch_app' },
    { value: 'code', label: 'Mã mẫu', prefixIcon: 'code' },
  ];
  reset(): void {
    this.generation.update(([key]) => [key + 1]);
    this.tab.set('preview');
  }
}
