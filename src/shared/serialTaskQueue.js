export class SerialTaskQueue {
  constructor() {
    this.tasks = [];
    this.running = false;
    this.closed = false;
  }

  enqueue(task) {
    if (this.closed) return Promise.reject(new Error("Capture operation queue is closed."));
    return new Promise((resolve, reject) => {
      this.tasks.push({ task, resolve, reject });
      this.pump();
    });
  }

  close() {
    this.closed = true;
    for (const item of this.tasks.splice(0)) item.reject(new Error("Capture operation queue is closed."));
  }

  pump() {
    if (this.running || this.closed) return;
    const item = this.tasks.shift();
    if (!item) return;
    this.running = true;
    Promise.resolve().then(item.task).then(item.resolve, item.reject).finally(() => {
      this.running = false;
      this.pump();
    });
  }
}
