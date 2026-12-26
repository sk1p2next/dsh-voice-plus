/* ---------------------------------------------------------------- client plugin entry */

exports.inject = ['slots']

exports.apply = function apply(ctx) {
  const controller = new VoiceController()
  const actions = controller.buildActions()
  ctx.effect(() => {
    controller.mount()
    return () => { controller.dispose() }
  })
  ctx.slots.inject('conversation.input.activity', () => ctx.slots.register({
    name: 'conversation.input.activity',
    inject: () => ({ hooks: { voice: controller.store }, actions }),
  }, VoiceActivity))
}
