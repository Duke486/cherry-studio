import type { AgentChannelEntity } from '@shared/data/api/schemas/agentChannels'

import type { ChannelAdapter } from './ChannelAdapter'

export type ChannelAdapterLoader = (channel: AgentChannelEntity, agentId: string) => Promise<ChannelAdapter>

// Debloat fork: WorkAgent IM channels are disabled. Keep this loader hollow so Vite
// does not bundle Feishu (@larksuiteoapi), Telegram, Discord, Slack, QQ, DingTalk,
// WeCom, or WeChat SDKs into out/main/.
export const loadChannelAdapter: ChannelAdapterLoader = async (channel, _agentId) => {
  throw new Error(`Channel adapter "${channel.type}" is disabled in this debloated build`)
}
