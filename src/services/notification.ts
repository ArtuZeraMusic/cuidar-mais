class NotificationManager {
  // Solicita permissão ao navegador para disparar notificações
  requestPermission() {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }

  // Dispara uma notificação nativa se o acesso estiver concedido
  show(title: string, body: string) {
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.png',
          tag: 'cuidar-mais-alert'
        });
      } catch (e) {
        console.error("Erro ao emitir notificação nativa:", e);
      }
    }
  }
}

export const notificationService = new NotificationManager();
