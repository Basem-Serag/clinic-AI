import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AiTriageChatComponent } from './features/ai-triage-chat/ai-triage-chat.component';

@Component({
  selector: 'app-root',
  imports: [AiTriageChatComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
