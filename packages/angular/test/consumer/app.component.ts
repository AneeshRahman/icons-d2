// A consumer standalone component, type-checked with strict templates against the built package (see tsconfig.json).
import { Component } from '@angular/core'
import { BellLinear, HouseBold, SolarIcon } from '@icons-d2/angular'
import type { SolarIconData } from '@icons-d2/angular'
import { QrCodeLinear } from '@icons-d2/angular/icons/qr-code-linear'
import { Home, MailCheck } from '@icons-d2/angular/sticker'
import { Heart } from '@icons-d2/angular/pixelarticons/icons/heart'

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [SolarIcon],
  template: `
    <solar-icon [icon]="BellLinear" />
    <solar-icon [icon]="BellLinear" [size]="20" color="#ffb575" [strokeWidth]="2" title="Notifications" />
    <solar-icon [icon]="home" size="1.5rem" label="Home" />
    <solar-icon [icon]="QrCodeLinear" strokeWidth="1" />
    <solar-icon [icon]="Home" [size]="20" [strokeWidth]="3" title="Home" />
    <solar-icon [icon]="Heart" color="#ffb575" />
    <solar-icon [icon]="bulk" />
  `,
})
export class ToolbarComponent {
  protected readonly BellLinear = BellLinear
  protected readonly QrCodeLinear = QrCodeLinear
  protected readonly home: SolarIconData = HouseBold
  protected readonly Home = Home
  protected readonly Heart = Heart
  protected readonly bulk: SolarIconData = MailCheck
}
