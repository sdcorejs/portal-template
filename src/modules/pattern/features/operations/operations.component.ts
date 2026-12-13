import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SdBadge } from '@sdcorejs/angular/components/badge';
import { SdBarcode } from '@sdcorejs/angular/components/barcode';
import { SdButton } from '@sdcorejs/angular/components/button';
import { SdCalendar, type SdCalendarOption } from '@sdcorejs/angular/components/calendar';
import { SdDataState } from '@sdcorejs/angular/components/data-state';
import { SdPrintSheet } from '@sdcorejs/angular/components/print-sheet';
import { SdTimeline, type SdTimelineItem } from '@sdcorejs/angular/components/timeline';
import { SdInput } from '@sdcorejs/angular/forms/input';
import { SdSegmentedComponent } from '@sdcorejs/angular/forms/segmented';
import { SdSelect } from '@sdcorejs/angular/forms/select';
import { SdIcon } from '@sdcorejs/angular/modules/icon';
import { normalizeSearch, type OrderStatus } from '../../data/pattern-query';
import { dateLabel, money, seedDeliveries, stages, total, type Delivery } from './orders';

@Component({
  selector: 'app-pattern-operations',
  standalone: true,
  imports: [
    RouterLink,
    SdBadge,
    SdBarcode,
    SdButton,
    SdCalendar,
    SdDataState,
    SdPrintSheet,
    SdTimeline,
    SdInput,
    SdSegmentedComponent,
    SdSelect,
    SdIcon,
  ],
  templateUrl: './operations.component.html',
  styleUrls: ['./operations.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperationsDemoComponent {
  // Mock Data
  readonly days = seedDeliveries(new Date());
  readonly orders = this.days.flat().reverse();
  readonly stages = stages;
  readonly money = money;
  readonly dateLabel = dateLabel;
  readonly periods = [
    { value: 7, label: '7 ngày' },
    { value: 14, label: '14 ngày' },
  ];
  readonly options = this.orders.map(row => ({ id: row.code, name: row.code + ' · ' + row.name }));
  readonly calendar: SdCalendarOption<Delivery> = {
    dataSource: {
      onLoad: () =>
        this.orders.map(row => ({
          id: row.code,
          title: row.code + ' · ' + row.name,
          start: row.scheduled,
          end: new Date(row.scheduled.getTime() + 45 * 60000),
          color: this.stage(row).ink,
          data: row,
        })),
    },
  };

  // Tokens
  readonly variant = input('overview');
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly initialView = window.matchMedia('(max-width: 767px)').matches ? 'agenda' : 'day';
  readonly appointmentId = signal<string | null>(null);
  readonly appointment = computed(() => this.orders.find(row => row.code === this.appointmentId()));
  readonly period = signal(7);
  readonly status = signal<OrderStatus | null>(null);
  readonly search = signal('');
  readonly selection = linkedSignal(() => this.orders.find(row => row.code === this.params().get('order'))?.code ?? this.orders[0].code);
  readonly selected = computed(() => this.orders.find(row => row.code === this.selection()) ?? this.orders[0]);
  readonly current = computed(() => this.days.slice(-this.period()));
  readonly previous = computed(() => this.days.slice(-2 * this.period(), -this.period()));
  readonly rows = computed(() => this.current().flat().reverse());
  readonly results = computed(() => {
    const key = normalizeSearch(this.search() ?? '');
    return this.rows().filter(
      row => (!this.status() || row.status === this.status()) && normalizeSearch(row.code + ' ' + row.name).includes(key)
    );
  });
  readonly page = linkedSignal({ source: this.results, computation: () => 0 });
  readonly pageSize = 6;
  readonly visible = computed(() => this.results().slice(this.page() * this.pageSize, (this.page() + 1) * this.pageSize));
  readonly metrics = computed(() => {
    const summarize = (rows: Delivery[]) => [
      total(rows),
      rows.length,
      Math.round(total(rows) / rows.length),
      rows.filter(r => r.status === 'done').length,
    ];
    const values = summarize(this.rows());
    const before = summarize(this.previous().flat());
    const daily = this.current().map(summarize);
    return [
      { label: 'Giá trị đơn hàng', icon: 'payments', color: '#2866df' },
      { label: 'Tổng đơn hàng', icon: 'shopping_bag', color: '#7858d5' },
      { label: 'Trung bình mỗi đơn', icon: 'receipt_long', color: '#df8116' },
      { label: 'Đã giao', icon: 'local_shipping', color: '#008776' },
    ].map((item, i) => {
      const change = ((values[i] - before[i]) / before[i]) * 100;
      const points = daily.map(day => day[i]);
      const min = Math.min(...points);
      const range = Math.max(...points) - min || 1;
      return {
        ...item,
        value: i % 2 === 0 ? money(values[i]) : values[i],
        up: change >= 0,
        delta: Math.abs(change).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%',
        line: points.map((v, j) => [(j * 90) / (points.length - 1), 30 - (26 * (v - min)) / range].join(',')).join(' '),
      };
    });
  });
  readonly chart = computed(() => {
    const max = Math.ceil(Math.max(...[...this.current(), ...this.previous()].map(total)) / 10000000) * 10;
    return {
      ticks: [max, max * 0.75, max * 0.5, max * 0.25, 0],
      days: this.current().map((day, i) => ({
        label: dateLabel(day[0].created),
        bars: [this.previous()[i], day].map(rows => ({
          height: total(rows) / 10000 / max,
          text: dateLabel(rows[0].created) + ' · ' + money(total(rows)),
        })),
      })),
    };
  });
  readonly distribution = computed(() => {
    let offset = 0;
    return stages.map(stage => {
      const count = this.rows().filter(row => row.status === stage.id).length;
      const percent = (count / this.rows().length) * 100;
      const start = offset;
      offset += percent;
      return { ...stage, count, percent, start };
    });
  });
  readonly timeline = computed<SdTimelineItem[]>(() => {
    const row = this.selected();
    const events: SdTimelineItem[] = [
      {
        id: 'created',
        at: row.created,
        icon: 'receipt_long',
        color: 'primary',
        content: { layout: 'event', data: { title: 'Đã tạo đơn hàng', note: row.owner + ' · ' + row.region } },
      },
    ];
    if (row.status !== 'pending')
      events.unshift({
        id: 'sent',
        at: new Date(row.created.getTime() + 3600000),
        icon: 'local_shipping',
        color: 'primary',
        content: { layout: 'event', data: { title: 'Đã bàn giao cho đơn vị vận chuyển', note: 'Giao tiêu chuẩn · ' + row.city } },
      });
    if (row.status === 'done')
      events.unshift({
        id: 'done',
        at: row.scheduled,
        icon: 'check_circle',
        color: 'success',
        content: { layout: 'event', data: { title: 'Giao hàng thành công', note: 'Người nhận đã xác nhận đủ hàng.' } },
      });
    return events;
  });

  stage(row: Delivery) {
    return stages.find(stage => stage.id === row.status)!;
  }
  resetFilters(): void {
    this.search.set('');
    this.status.set(null);
  }
}
