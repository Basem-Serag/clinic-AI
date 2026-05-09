import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

type AvatarSize = 'thumb' | 'fab' | 'hero' | 'sm' | 'md' | 'lg';
type ResolvedAvatarSize = 'thumb' | 'fab' | 'hero';
type AvatarStatus = 'ready' | 'thinking' | 'speaking';

@Component({
  selector: 'app-avatar-assistant',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure
      class="avatar"
      [class.avatar--thumb]="resolvedSize() === 'thumb'"
      [class.avatar--fab]="resolvedSize() === 'fab'"
      [class.avatar--hero]="resolvedSize() === 'hero'"
      [class.avatar--speaking]="resolvedSpeaking()"
      [class.avatar--thinking]="resolvedStatus() === 'thinking'"
      [class.avatar--muted]="!voiceEnabled()"
      aria-label="Clinic assistant avatar">
      <div
        class="avatar__portrait avatar-wrap"
        [class.hero]="resolvedSize() === 'hero'"
        [class.is-speaking]="resolvedSpeaking()"
        aria-hidden="true">
        @if (!imageFailed()) {
          <img
            class="avatar-image"
            [ngSrc]="resolvedSize() === 'hero' ? 'assets/images/dentist-avatar-hero.png' : 'assets/images/dentist-avatar.png'"
            [width]="resolvedSize() === 'hero' ? 512 : 144"
            [height]="resolvedSize() === 'hero' ? 512 : 144"
            [priority]="resolvedSize() === 'hero'"
            alt=""
            (error)="onImageError()" />
        } @else {
          <span class="avatar__fallback">CA</span>
        }
        @if (resolvedShowMouthOverlay()) {
          <span class="avatar__mouth" aria-hidden="true"></span>
        }
        @if (resolvedShowEqualizer()) {
          <span class="avatar__bars" aria-hidden="true">
            <i></i><i></i><i></i>
          </span>
        }
      </div>
      @if (showCaption()) {
        <figcaption>{{ caption() }}</figcaption>
      }
    </figure>
  `,
  styles: [
    `
      .avatar {
        align-items: center;
        --mouth-closed-height: 3px;
        --mouth-left: 50%;
        --mouth-open-height: 12px;
        --mouth-top: 36%;
        --mouth-width: 18px;
        display: grid;
        flex: 0 0 auto;
        gap: 0.34rem;
        justify-items: center;
        margin: 0;
        min-width: 0;
      }

      .avatar-wrap {
        display: inline-block;
        isolation: isolate;
      }

      .avatar__portrait {
        background: linear-gradient(180deg, var(--clinic-surface) 0%, var(--clinic-light) 100%);
        border: 2px solid rgba(255, 255, 255, 0.9);
        box-shadow: 0 12px 26px rgba(6, 26, 51, 0.14), 0 0 0 1px rgba(46, 211, 208, 0.18);
        overflow: hidden;
        position: relative;
      }

      .avatar__portrait::after {
        background: linear-gradient(180deg, transparent 58%, rgba(6, 26, 51, 0.08) 100%);
        content: '';
        inset: 0;
        pointer-events: none;
        position: absolute;
      }

      .avatar__portrait img {
        display: block;
        height: 100%;
        object-fit: cover;
        position: relative;
        z-index: 1;
        width: 100%;
      }

      .avatar__fallback {
        align-items: center;
        color: var(--clinic-teal-dark);
        display: flex;
        font-size: 0.84rem;
        font-weight: 800;
        height: 100%;
        justify-content: center;
        letter-spacing: 0;
        width: 100%;
      }

      .avatar--thumb .avatar__portrait,
      .avatar--fab .avatar__portrait {
        border-radius: 50%;
      }

      .avatar--thumb .avatar__portrait {
        height: 2.3rem;
        width: 2.3rem;
      }

      .avatar--fab .avatar__portrait {
        height: 3rem;
        width: 3rem;
      }

      .avatar--hero {
        align-self: end;
        --mouth-closed-height: 5px;
        --mouth-left: 50.3%;
        --mouth-open-height: 18px;
        --mouth-top: 48.9%;
        --mouth-width: 24px;
        height: clamp(13.5rem, 25vw, 16.5rem);
        justify-self: start;
        margin: 0;
        width: clamp(10.6rem, 21vw, 13rem);
      }

      .avatar--hero .avatar__portrait {
        background: transparent;
        border: 0;
        border-radius: 0;
        box-shadow: none;
        height: 100%;
        overflow: visible;
        width: 100%;
      }

      .avatar--hero .avatar__portrait::after {
        display: none;
      }

      .avatar--hero .avatar__portrait img {
        height: 130%;
        left: 50%;
        max-width: none;
        object-fit: contain;
        position: absolute;
        top: 2%;
        transform: translateX(-50%);
        width: auto;
      }

      .avatar--speaking .avatar__portrait {
        box-shadow: 0 14px 30px rgba(6, 26, 51, 0.18), 0 0 0 4px rgba(46, 211, 208, 0.22);
      }

      .avatar--hero.avatar--speaking .avatar__portrait {
        animation: heroBreath 760ms ease-in-out infinite;
        filter: drop-shadow(0 0 22px rgba(46, 211, 208, 0.45));
      }

      .avatar__mouth {
        background: radial-gradient(ellipse at 50% 40%, #9b3d45 0 32%, #5a1f29 74%);
        border: 1px solid rgba(255, 238, 238, 0.82);
        border-radius: 999px;
        box-shadow: inset 0 -1px 1px rgba(0, 0, 0, 0.24), 0 1px 2px rgba(6, 26, 51, 0.18);
        height: var(--mouth-closed-height);
        left: var(--mouth-left);
        opacity: 0;
        position: absolute;
        top: var(--mouth-top);
        transform: translate(-50%, -50%) scaleX(0.9);
        transform-origin: center;
        transition: opacity 80ms ease;
        width: var(--mouth-width);
        z-index: 5;
      }

      /*
       * Hero mouth coordinates are tuned against dentist-avatar-hero.png
       * after cropping the cutout larger in the header panel. If the image
       * changes, adjust --mouth-left and --mouth-top on .avatar--hero.
       */
      .avatar--speaking .avatar__mouth {
        animation: talkMouth 120ms ease-in-out infinite alternate;
        opacity: 0.96;
      }

      .avatar-wrap.is-speaking .avatar__mouth {
        animation: talkMouth 120ms ease-in-out infinite alternate;
        opacity: 0.96;
      }

      .avatar--hero .avatar__mouth {
        border-color: rgba(255, 222, 222, 0.9);
        box-shadow:
          inset 0 -1px 2px rgba(0, 0, 0, 0.28),
          0 1px 3px rgba(6, 26, 51, 0.2);
      }

      .avatar__bars {
        align-items: end;
        bottom: 0.2rem;
        display: inline-flex;
        gap: 0.12rem;
        height: 0.72rem;
        position: absolute;
        right: -0.12rem;
        z-index: 4;
      }

      .avatar__bars i {
        animation: voiceBar 640ms ease-in-out infinite;
        background: var(--clinic-cyan);
        border-radius: 999px;
        display: block;
        height: 0.32rem;
        width: 0.16rem;
      }

      .avatar__bars i:nth-child(2) {
        animation-delay: 110ms;
      }

      .avatar__bars i:nth-child(3) {
        animation-delay: 220ms;
      }

      .avatar--hero .avatar__bars {
        bottom: 1rem;
        right: 0.9rem;
        transform: scale(1.25);
      }

      .avatar--muted {
        opacity: 0.88;
      }

      figcaption {
        color: rgba(255, 255, 255, 0.86);
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1.1;
        min-height: 0.85rem;
        text-align: center;
        white-space: nowrap;
      }

      @keyframes avatarPulse {
        0%,
        100% {
          transform: scale(1);
        }

        50% {
          transform: scale(1.025);
        }
      }

      @keyframes talkMouth {
        from {
          height: var(--mouth-closed-height);
          transform: translate(-50%, -50%) scaleX(0.9);
        }

        to {
          height: var(--mouth-open-height);
          transform: translate(-50%, -50%) scaleX(1.2);
        }
      }

      @keyframes heroBreath {
        0%,
        100% {
          transform: translateY(0) scale(1);
        }

        50% {
          transform: translateY(-1px) scale(1.012);
        }
      }

      @keyframes voiceBar {
        0%,
        100% {
          height: 0.24rem;
        }

        50% {
          height: 0.72rem;
        }
      }

      @media (max-width: 640px) {
        .avatar--hero {
          --mouth-closed-height: 3px;
          --mouth-open-height: 12px;
          --mouth-width: 15px;
          --mouth-top: 48.9%;
          height: 8.4rem;
          margin: 0;
          width: 6.6rem;
        }

        .avatar--hero .avatar__portrait {
          background: transparent;
          border: 0;
          border-radius: 0;
          box-shadow: none;
          overflow: visible;
        }

        .avatar--hero .avatar__portrait img {
          height: 130%;
        }
      }
    `,
  ],
})
export class AvatarAssistantComponent {
  readonly size = input<AvatarSize>('hero');
  readonly isSpeaking = input(false);
  readonly status = input<AvatarStatus>('ready');
  readonly speaking = input(false);
  readonly showMouthOverlay = input(false);
  readonly showEqualizer = input(false);
  readonly voiceEnabled = input(true);
  readonly compact = input(false);
  readonly hero = input(false);
  readonly imageFailed = signal(false);

  readonly resolvedSize = computed<ResolvedAvatarSize>(() => {
    if (this.hero()) return 'hero';
    if (this.compact()) return 'thumb';

    switch (this.size()) {
      case 'lg':
      case 'hero':
        return 'hero';
      case 'md':
      case 'fab':
        return 'fab';
      case 'sm':
      case 'thumb':
        return 'thumb';
    }
  });

  readonly resolvedSpeaking = computed(() => this.isSpeaking() || this.speaking() || this.status() === 'speaking');
  readonly resolvedStatus = computed<AvatarStatus>(() => (this.resolvedSpeaking() ? 'speaking' : this.status()));
  readonly resolvedShowMouthOverlay = computed(
    () => this.showMouthOverlay() && this.resolvedSize() === 'hero'
  );
  readonly resolvedShowEqualizer = computed(() => this.showEqualizer() && this.resolvedSpeaking());
  readonly showCaption = computed(() => false);

  readonly caption = computed(() => {
    if (!this.voiceEnabled()) {
      return 'Voice off';
    }

    return this.resolvedStatus() === 'speaking' ? 'Speaking' : 'Ready';
  });

  onImageError(): void {
    this.imageFailed.set(true);
  }
}
