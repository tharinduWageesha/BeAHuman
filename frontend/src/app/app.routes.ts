import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { DetectorPageComponent } from './pages/detector/detector.component';
import { HumanizerPageComponent } from './pages/humanizer/humanizer.component';
import { HowItWorksPageComponent } from './pages/how-it-works/how-it-works.component';
import { AboutPageComponent } from './pages/about/about.component';
import { PrivacyPageComponent } from './pages/privacy/privacy.component';
import { FaqPageComponent } from './pages/faq/faq.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'BeAHuman — Make Your Words Feel Human' },
  { path: 'detector', component: DetectorPageComponent, title: 'AI Detector — BeAHuman' },
  { path: 'humanizer', component: HumanizerPageComponent, title: 'Text Humanizer — BeAHuman' },
  { path: 'how-it-works', component: HowItWorksPageComponent, title: 'How It Works — BeAHuman' },
  { path: 'about', component: AboutPageComponent, title: 'About Us — BeAHuman' },
  { path: 'privacy', component: PrivacyPageComponent, title: 'Privacy Policy — BeAHuman' },
  { path: 'faq', component: FaqPageComponent, title: 'FAQ — BeAHuman' },
  { path: '**', redirectTo: '' }
];
