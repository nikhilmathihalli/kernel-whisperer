/**
 * Session Logger for tracking learning interactions
 * Tracks all user interactions, AI responses, and annotations
 */

export class SessionLogger {
  constructor() {
    this.sessionId = `session_${Date.now()}`;
    this.startTime = Date.now();
    this.interactions = [];
  }

  logInteraction(type, data) {
    const interaction = {
      id: `interaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      type, // 'tutor_question', 'kernel_change', 'preset_selected', 'image_upload', 'annotation'
      data,
      annotations: [],
    };
    this.interactions.push(interaction);
    return interaction.id;
  }

  addAnnotation(interactionId, annotation) {
    const interaction = this.interactions.find(i => i.id === interactionId);
    if (interaction) {
      interaction.annotations.push({
        ...annotation,
        timestamp: Date.now(),
      });
    }
  }

  getSession() {
    return {
      sessionId: this.sessionId,
      startTime: this.startTime,
      endTime: Date.now(),
      duration: Date.now() - this.startTime,
      interactions: this.interactions,
    };
  }

  exportJSON() {
    return JSON.stringify(this.getSession(), null, 2);
  }

  exportMarkdown() {
    let md = `# Learning Session Trace\n\n`;
    md += `**Session ID:** ${this.sessionId}\n`;
    md += `**Start Time:** ${new Date(this.startTime).toLocaleString()}\n`;
    md += `**Duration:** ${Math.round((Date.now() - this.startTime) / 1000)}s\n\n`;
    md += `---\n\n`;

    this.interactions.forEach((interaction, idx) => {
      md += `## Interaction ${idx + 1}: ${interaction.type}\n\n`;
      md += `**Time:** ${new Date(interaction.timestamp).toLocaleTimeString()}\n\n`;

      switch (interaction.type) {
        case 'tutor_question':
          md += `**Question:** ${interaction.data.question}\n\n`;
          if (interaction.data.response) {
            md += `**AI Response:**\n${interaction.data.response}\n\n`;
          }
          break;
        case 'kernel_change':
          md += `**Kernel:**\n\`\`\`json\n${JSON.stringify(interaction.data.kernel, null, 2)}\n\`\`\`\n\n`;
          break;
        case 'preset_selected':
          md += `**Preset:** ${interaction.data.presetName}\n\n`;
          break;
        case 'image_upload':
          md += `**Image uploaded:** ${interaction.data.filename || 'Unknown'}\n\n`;
          break;
      }

      if (interaction.annotations.length > 0) {
        md += `### Annotations:\n\n`;
        interaction.annotations.forEach(ann => {
          const emoji = ann.type === 'correct' ? '✅' : ann.type === 'partial' ? '⚠️' : '❌';
          md += `${emoji} **${ann.type.toUpperCase()}**: ${ann.note}\n\n`;
        });
      }

      md += `---\n\n`;
    });

    return md;
  }

  clear() {
    this.interactions = [];
    this.startTime = Date.now();
    this.sessionId = `session_${Date.now()}`;
  }
}

// Singleton instance
export const sessionLogger = new SessionLogger();

