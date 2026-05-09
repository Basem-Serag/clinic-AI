import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ChatFabComponent } from './components/chat-fab/chat-fab.component';
import { ChatWindowComponent } from './components/chat-window/chat-window.component';

@Component({
  selector: 'app-ai-triage-chat',
  imports: [ChatFabComponent, ChatWindowComponent],
  templateUrl: './ai-triage-chat.component.html',
  styleUrl: './ai-triage-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiTriageChatComponent {
  readonly isOpen = signal(false);
  readonly isRendered = signal(false);

  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  open(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }

    this.isRendered.set(true);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    this.closeTimer = setTimeout(() => {
      this.isRendered.set(false);
      this.closeTimer = null;
    }, 220);
  }
}
