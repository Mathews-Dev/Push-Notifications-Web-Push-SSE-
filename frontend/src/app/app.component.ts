import { Component, OnInit, inject } from '@angular/core';
import { NotificationService } from './notification.service';

@Component({ selector: 'app-root', standalone: true, templateUrl: './app.component.html', styleUrl: './app.component.css' })
export class AppComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  enabled = false;
  busy = false;
  message = '';

  async ngOnInit() {
    this.enabled = await this.notifications.isSubscribed();
    this.notifications.clicks().subscribe(({ action, notification }) => {
      const url = notification.data?.url;
      if (url && action !== 'dismiss') window.location.href = url;
    });
  }

  async toggle() {
    this.busy = true;
    this.message = '';
    try {
      if (this.enabled) await this.notifications.unsubscribe(); else await this.notifications.subscribe();
      this.enabled = !this.enabled;
      this.message = this.enabled ? 'Notificaciones activadas.' : 'Notificaciones desactivadas.';
    } catch (error) { this.message = error instanceof Error ? error.message : 'No se pudo actualizar la suscripcion.'; }
    finally { this.busy = false; }
  }
}
