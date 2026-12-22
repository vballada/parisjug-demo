import { formatDate } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of } from 'rxjs';
import { Receipt, TestCount, toDate } from './run-files';
import { TalkPageService } from './talk-page.service';

interface ReceiptLine {
  id: string;
  label: string;
  value: string;
}

@Component({
  selector: 'app-talk-page',
  templateUrl: './talk-page.html',
  styleUrl: './talk-page.css',
})
export class TalkPage {
  private readonly service = inject(TalkPageService);

  /** undefined while loading, null when the links cannot be loaded. */
  protected readonly links = toSignal(orNull(this.service.links()));
  protected readonly photoUrl = toSignal(orNull(this.service.photoUrl()));
  protected readonly photoFailed = signal(false);

  private readonly receipt = toSignal(orNull(this.service.receipt()));
  private readonly liveSince = toSignal(orNull(this.service.liveSince()));

  protected readonly receiptLines = computed(() => {
    const receipt = this.receipt();
    return receipt ? toLines(receipt, this.liveSince() ?? null) : [];
  });
}

function orNull<T>(source: Observable<T>): Observable<T | null> {
  return source.pipe(catchError(() => of(null)));
}

/** One line per known value: an unknown one is left out. */
function toLines(receipt: Receipt, liveSince: Date | null): ReceiptLine[] {
  const { tests, tasks, diff } = receipt;
  return [
    { id: 'jira-keys', label: 'Jira', value: receipt.jiraKeys.join(', ') },
    { id: 'started', label: 'Started', value: time(toDate(receipt.startedAt)) },
    { id: 'live', label: 'Live', value: time(liveSince) },
    { id: 'commit', label: 'Commit', value: receipt.commit },
    {
      id: 'pull-requests',
      label: 'Pull requests',
      value: receipt.pullRequests.map((number) => `#${number}`).join(', '),
    },
    { id: 'tests-back', label: 'Back-end tests', value: passed(tests.back) },
    { id: 'tests-front', label: 'Front-end tests', value: passed(tests.front) },
    { id: 'tasks', label: 'Tasks', value: `${tasks.done} / ${tasks.total} done` },
    {
      id: 'diff',
      label: 'Diff',
      value: diff ? `${diff.files} files, +${diff.insertions} −${diff.deletions}` : '',
    },
  ].filter((line) => line.value);
}

function time(date: Date | null): string {
  return date ? formatDate(date, 'd MMM y, HH:mm', 'en-US') : '';
}

function passed(count: TestCount | null): string {
  return count ? `${count.passed} / ${count.total} passed` : '';
}
