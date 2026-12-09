import React from 'react';
import { Icon } from '../../../elements/Icon';
import { Card } from "../../../elements/Card";

// Left-bordered quote card for sample user prompts in help content (e.g. MCP
// example questions).
export const HelpPromptCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Card muted className="help-prompt-card">
    <Icon name="chat-quote" className="help-prompt-card-icon" />
    <em>{children}</em>
  </Card>
);
