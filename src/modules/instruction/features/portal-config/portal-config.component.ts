import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SdButton } from '@sdcorejs/angular/components/button';
import { SdBadge } from '@sdcorejs/angular/components/badge';
import { SdCodeEditor } from '@sdcorejs/angular/components/code-editor';
import { SdIcon } from '@sdcorejs/angular/modules/icon';
import { SdConfirmService } from '@sdcorejs/angular/services/confirm';
import { SdSelect } from '@sdcorejs/angular/forms/select';
import { SdSwitch } from '@sdcorejs/angular/forms/switch';
import type { Language } from '@sdcorejs/utils/models';

import {
  DEFAULT_PORTAL_CONFIG,
  PortalConfig,
  PortalNumberFormat,
  loadPortalConfig,
  resetPortalConfig,
  savePortalConfig,
} from '../../../../app/configurations/portal-config';

@Component({
  selector: 'app-portal-config',
  standalone: true,
  imports: [SdBadge, SdButton, SdCodeEditor, SdIcon, SdSelect, SdSwitch],
  templateUrl: './portal-config.component.html',
  styleUrls: ['./portal-config.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortalConfigComponent {
  private readonly confirm = inject(SdConfirmService);
  readonly storageError = signal('');
  private readonly initial = loadPortalConfig();

  numberFormat = signal<PortalNumberFormat>(this.initial.numberFormat);
  language = signal<Language>(this.initial.language);
  useTabRouter = signal<boolean>(this.initial.useTabRouter);

  sidebarVersion = signal<1 | 2 | 3>(this.initial.sidebarVersion);
  sidebarOptions = [
    { id: 1, name: 'Version 1 — Nhóm biểu tượng' },
    { id: 2, name: 'Version 2 — Điều hướng hai tầng' },
    { id: 3, name: 'Version 3 — Menu thu gọn' },
  ];
  numberFormatOptions = [
    { id: '1.234.567,89', name: '1.234.567,89 · Việt Nam' },
    { id: '1,234,567.89', name: '1,234,567.89 · Hoa Kỳ' },
  ];

  languageOptions = [
    { id: 'vi', name: 'Tiếng Việt' },
    { id: 'en', name: 'English' },
    { id: 'ja', name: '日本語' },
    { id: 'ko', name: '한국어' },
    { id: 'zh', name: '中文' },
  ];

  readonly sidebarHints = {
    1: 'Biểu tượng nhóm nằm cạnh danh sách trang. Chọn nhóm để đổi danh sách.',
    2: 'Thanh biểu tượng có nhãn. Nhấn vào một nhóm để mở menu cấp hai.',
    3: 'Các nhóm đặt trong một cây menu. Có thể thu gọn và mở lại trang gần đây.',
  };
  readonly languageName = computed(() => this.languageOptions.find(item => item.id === this.language())?.name);
  readonly numberPreview = computed(() =>
    new Intl.NumberFormat(this.numberFormat() === '1.234.567,89' ? 'vi-VN' : 'en-US').format(1234567.89)
  );

  hasChanges = computed(
    () =>
      this.numberFormat() !== this.initial.numberFormat ||
      this.language() !== this.initial.language ||
      this.useTabRouter() !== this.initial.useTabRouter ||
      this.sidebarVersion() !== this.initial.sidebarVersion
  );

  onSave(): void {
    const config: PortalConfig = {
      numberFormat: this.numberFormat(),
      language: this.language(),
      useTabRouter: this.useTabRouter(),
      sidebarVersion: this.sidebarVersion(),
    };
    this.apply(() => savePortalConfig(config));
  }

  async onReset(): Promise<void> {
    try {
      await this.confirm.confirm(
        'Portal sẽ dùng lại sidebar V1, tiếng Việt, định dạng số Việt Nam và tắt chế độ nhiều tab trên trình duyệt này.',
        {
          title: 'Khôi phục cấu hình mặc định?',
          icon: 'settings_backup_restore',
          yesTitle: 'Khôi phục và tải lại',
          noTitle: 'Hủy',
          enableBackdropClose: true,
        }
      );
    } catch (reason) {
      if (reason !== 'CANCEL') throw reason;
      return;
    }
    this.apply(resetPortalConfig);
  }

  private apply(write: () => void): void {
    try {
      write();
    } catch {
      this.storageError.set('Không thể lưu cấu hình. Hãy cho phép trình duyệt lưu dữ liệu trang rồi thử lại.');
      return;
    }
    window.location.reload();
  }

  defaultsCode = `const DEFAULT_PORTAL_CONFIG: PortalConfig = ${JSON.stringify(DEFAULT_PORTAL_CONFIG, null, 2)};`;
}
