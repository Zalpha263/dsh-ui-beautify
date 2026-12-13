/** Minimal Typert stand-in for host tests: service identity plus a no-op decorator. */
export class TypertRemoteService {
  constructor(ctx, name) {
    this.ctx = ctx
    this.name = name
  }
}

export function Remote() {
  return (_value, context) => {
    context.addInitializer(function () {})
  }
}
