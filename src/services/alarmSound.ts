class AlarmSoundManager {
  private audioCtx: AudioContext | null = null;
  private intervalId: any = null;

  // Inicia a reprodução do som de alarme pulsante
  start() {
    if (this.audioCtx || this.intervalId) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn("Web Audio API não é suportada neste navegador.");
        return;
      }
      this.audioCtx = new AudioContextClass();
    } catch (e) {
      console.error("Falha ao inicializar o AudioContext:", e);
      return;
    }

    let alternate = true;

    // Dispara uma sequência de beeps duplo a cada segundo
    this.intervalId = setInterval(() => {
      if (!this.audioCtx) return;
      
      // Alguns navegadores suspendem o áudio até uma interação direta
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      if (alternate) {
        // Sequência rápida de 2 beeps curtos (tom de alerta médico clássico a 880Hz)
        this.playBeep(880, 0.12);
        setTimeout(() => {
          this.playBeep(880, 0.12);
        }, 180);
      }
      alternate = !alternate;
    }, 800);
  }

  // Gera o tom do beep individualmente com controle de volume exponencial
  private playBeep(frequency: number, duration: number) {
    if (!this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);

      // Inicia volume moderado e faz um fade-out rápido para soar natural
      gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.start(this.audioCtx.currentTime);
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      console.error("Erro na oscilação de áudio:", e);
    }
  }

  // Encerra imediatamente a reprodução e limpa contextos
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.audioCtx) {
      try {
        if (this.audioCtx.state !== 'closed') {
          this.audioCtx.close();
        }
      } catch (e) {
        console.error("Erro ao fechar o AudioContext:", e);
      }
      this.audioCtx = null;
    }
  }
}

// Exporta como singleton
export const alarmSound = new AlarmSoundManager();
