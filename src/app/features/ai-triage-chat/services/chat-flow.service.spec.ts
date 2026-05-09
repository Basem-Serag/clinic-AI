import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { ChatApiService } from './chat-api.service';
import { ChatFlowService } from './chat-flow.service';
import { TriageApiService } from './triage-api.service';
import { VoiceApiService } from './voice-api.service';

describe('ChatFlowService', () => {
  let service: ChatFlowService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ChatApiService,
          useValue: {
            sendMessage: () => throwError(() => new Error('backend unavailable in unit test')),
          },
        },
        {
          provide: TriageApiService,
          useValue: {
            submit: () => throwError(() => new Error('backend unavailable in unit test')),
          },
        },
        {
          provide: VoiceApiService,
          useValue: {
            speak: () => throwError(() => new Error('backend unavailable in unit test')),
          },
        },
      ],
    });
    service = TestBed.inject(ChatFlowService);
  });

  it('starts with the configured assistant greeting and quick replies', async () => {
    await service.restartChat();

    expect(service.messages()[0]?.text).toBe("Hi, I'm the clinic assistant. How can I help today?");
    expect(service.options().map((option) => option.label)).toContain('I need an emergency appointment');
  });

  it('answers general questions only from approved FAQ data', async () => {
    await service.restartChat();
    await service.chooseOption({ id: 'general-question', label: 'I have a general question', value: 'general-question' });
    await service.submitInput('How can I contact reception?');

    expect(service.messages().some((message) => message.text.includes('How can I contact the clinic?'))).toBe(true);
  });
});
