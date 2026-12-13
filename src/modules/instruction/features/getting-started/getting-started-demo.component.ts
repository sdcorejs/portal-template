import { SdSegmentedComponent } from '@sdcorejs/angular/forms/segmented';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-overview-demo',
  imports: [SdSegmentedComponent, RouterLink],
  template: `
    <div class="controls">
      <sd-segmented
        size="sm"
        type="outline"
        ariaLabel="Chọn nội dung"
        [items]="modes"
        [model]="selected()"
        (modelChange)="selectMode($event)" />
    </div>
    <div class="card">
      <h3>{{ choice().title }}</h3>
      <p>{{ choice().text }}</p>
      @if (choice().id === 'storybook') {
        <a class="demo-link" href="http://localhost:6006" target="_blank" rel="noopener">Mở Storybook ↗</a>
      } @else {
        <a class="demo-link" [routerLink]="choice().path">Mở {{ choice().title }}</a>
      }
    </div>
    <p><a routerLink="/instruction/instroduction">Xem bài trình bày giới thiệu Core UI →</a></p>
  `,
  styleUrl: '../../components/instruction-example/demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewDemoComponent {
  readonly selected = signal('instructions');
  readonly options = [
    {
      id: 'instructions',
      title: 'Học quy ước',
      text: 'Instructions giải thích kiến trúc, quyền, naming và quy trình tích hợp.',
      path: '/instruction/architecture',
    },
    {
      id: 'storybook',
      title: 'Thử component API',
      text: 'Storybook có Controls và từng story riêng. Cần chạy npm run storybook ở terminal thứ hai.',
      path: '',
    },
    {
      id: 'pages',
      title: 'Trải nghiệm nghiệp vụ',
      text: 'Pages có bảng, bộ lọc, hồ sơ, tạo/cập nhật và lưu phiên mô phỏng.',
      path: '/page/company',
    },
  ];
  readonly modes = this.options.map(item => ({ value: item.id, label: item.title }));
  selectMode(value: unknown): void {
    if (typeof value === 'string') this.selected.set(value);
  }
  readonly choice = computed(() => this.options.find(item => item.id === this.selected())!);
}
@Component({
  selector: 'app-setup-demo',
  imports: [RouterLink],
  template: `
    @for (step of steps; track step; let i = $index) {
      <label><input type="checkbox" [checked]="done().includes(i)" (change)="toggle(i)" />{{ step }}</label>
    }
    <p role="status">{{ done().length }}/3 bước hoàn tất</p>
    @if (done().length === 3) {
      <div class="status">
        <a routerLink="/page/company">Review Portal</a> ·
        <a href="http://localhost:6006" target="_blank" rel="noopener">Review Storybook ↗</a>
      </div>
    }
  `,
  styleUrl: '../../components/instruction-example/demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetupDemoComponent {
  readonly steps = ['Node và npm ci hoàn tất', 'Portal ở cổng 2208 đã sẵn sàng', 'Storybook ở cổng 6006 đã sẵn sàng'];
  readonly done = signal<number[]>([]);
  toggle(i: number): void {
    this.done.update(items => (items.includes(i) ? items.filter(item => item !== i) : [...items, i]));
  }
}
