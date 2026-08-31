import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SwPush } from '@angular/service-worker';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api';
const VAPID_PUBLIC_KEY = 'BCZDReWi-PI-Q97IQsEelAcayDAYN938PjIdaj_PD6j_TkHhE_FuSWEm8edxHQVTRJmAb_apGxBwS1YIF_NWFGs';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly swPush = inject(SwPush);
  private readonly userId = 'demo-user-1';

  async isSubscribed(): Promise<boolean> {
    return Boolean(await firstValueFrom(this.swPush.subscription));
  }

  async subscribe(): Promise<void> {
    if (!('Notification' in window) || !this.swPush.isEnabled) throw new Error('Este navegador no soporta Web Push o el service worker no esta activo.');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('El permiso de notificaciones fue rechazado.');
    const subscription = await this.swPush.requestSubscription({ serverPublicKey: VAPID_PUBLIC_KEY });
    await firstValueFrom(this.http.post(`${API_URL}/subscribe`, { userId: this.userId, subscription }));
  }

  async unsubscribe(): Promise<void> {
    const subscription = await firstValueFrom(this.swPush.subscription);
    if (!subscription) return;
    await firstValueFrom(this.http.delete(`${API_URL}/subscribe`, { body: { userId: this.userId, endpoint: subscription.endpoint } }));
    await subscription.unsubscribe();
  }

  clicks() { return this.swPush.notificationClicks; }
}
