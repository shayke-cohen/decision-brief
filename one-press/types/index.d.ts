export type MessageText = string

declare module 'claude-code' {
  interface PluginState {
    'one-press': {
      /** The message whose choices are still open, or '' when none is. */
      open: MessageText
      /** The last progress line an agent wrote, or ''. */
      progress: string
      /** When the skill text this session was last told about was written, in ms; 0 before that. */
      told: number
    }
  }
}
