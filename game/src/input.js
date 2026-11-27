// Turkey Run — keyboard and mouse input, one job: turn presses and clicks into
// game actions (jump, duck, start, restart, pause, mute) without the page scrolling
// or the browser stealing the keys.

export class Input {
  constructor(canvas) {
    this.jumpPressed = false;
    this.duckHeld = false;
    this.duckPressed = false;
    this.startPressed = false;
    this.restartPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const code = event.code;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        event.preventDefault();
        this.jumpPressed = true;
        this.startPressed = true;
        this.restartPressed = true;
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        event.preventDefault();
        this.duckHeld = true;
        this.duckPressed = true;
      } else if (code === 'Enter') {
        this.startPressed = true;
        this.restartPressed = true;
      } else if (code === 'KeyR') {
        this.restartPressed = true;
      } else if (code === 'KeyP' || code === 'Escape') {
        this.pausePressed = true;
      } else if (code === 'KeyM') {
        this.mutePressed = true;
      }
    });

    window.addEventListener('keyup', (event) => {
      const code = event.code;
      if (code === 'ArrowDown' || code === 'KeyS') this.duckHeld = false;
    });

    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      this.clickX = ((event.clientX - rect.left) / rect.width) * 960;
      this.clickY = ((event.clientY - rect.top) / rect.height) * 540;
      this.clicked = true;
      this.jumpPressed = true;
      this.startPressed = true;
      this.restartPressed = true;
    });

    // A click anywhere also counts as a duck when the pointer is low on the screen.
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      const y = ((event.clientY - rect.top) / rect.height) * 540;
      this.pointerLow = y > 400;
    });
    this.pointerLow = false;
  }

  // Called once per frame after the game has read the presses: edge-triggered
  // flags clear so one press never fires twice.
  consumeFrame() {
    this.jumpPressed = false;
    this.duckPressed = false;
    this.startPressed = false;
    this.restartPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.clicked = false;
  }
}
