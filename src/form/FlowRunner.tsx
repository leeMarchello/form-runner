import React, { useMemo, useState } from 'react';
import { ComponentNode, FlowDefinition, FlowEventDefinition, ScreenDefinition, SubmitResult } from './FlowTypes';

interface FlowRunnerProps {
  flow: FlowDefinition;
  submitPayment: (data: Record<string, string>) => Promise<SubmitResult>;
}

const GAP_PX = 8; // Maps schema `gap` units cleanly to spacing

export const FlowRunner: React.FC<FlowRunnerProps> = ({ flow, submitPayment }) => {
  const [currentScreenId, setCurrentScreenId] = useState<string>(flow.screens[0]?.id ?? '');
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const screenMap = useMemo(() => {
    return new Map<string, ScreenDefinition>(flow.screens.map((s) => [s.id, s]));
  }, [flow.screens]);

  const eventMap = useMemo(() => {
    return new Map<string, FlowEventDefinition>(flow.events.map((ev) => [ev.type, ev]));
  }, [flow.events]);

  const dispatchEvent = async (eventType: string) => {
    const eventDef = eventMap.get(eventType);
    if (!eventDef) {
      console.warn(`Unhandled event: ${eventType}`);
      return;
    }

    for (const action of eventDef.actions) {
      if (action.type === 'navigate') {
        setCurrentScreenId(action.screenId);
        return;
      }

      if (action.type === 'submitPayment') {
        if (isSubmitting) return;

        setIsSubmitting(true);
        setErrorMessage(null);

        try {
          const result = await submitPayment(formValues);
          setIsSubmitting(false);

          if (result.status === 'authorized') {
            await dispatchEvent(action.eventOnSuccess);
          } else {
            // Declined result still maps to the error event per flow spec
            await dispatchEvent(action.eventOnError);
          }
          return;
        } catch (err) {
          setIsSubmitting(false);
          setErrorMessage(err instanceof Error ? err.message : 'Payment submission failed');
          await dispatchEvent(action.eventOnError);
          return;
        }
      }
    }
  };

  const handleInputChange = (name: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const renderComponent = (node: ComponentNode, key: string): React.ReactNode => {
    switch (node.componentType) {
      case 'Container': {
        const gap = (node.gap ?? 1) * GAP_PX;
        return (
          <div
            key={key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${gap}px`,
            }}
          >
            {node.components.map((child, idx) => renderComponent(child, `${key}-c-${idx}`))}
          </div>
        );
      }

      case 'Form': {
        const gap = (node.gap ?? 1) * GAP_PX;
        return (
          <form
            key={key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${gap}px`,
            }}
            onSubmit={(e) => {
              e.preventDefault();
              void dispatchEvent(node.eventOnSubmit);
            }}
          >
            {node.components.map((child, idx) => renderComponent(child, `${key}-f-${idx}`))}
          </form>
        );
      }

      case 'Text':
        return <p key={key}>{node.text}</p>;

      case 'Input': {
        const inputId = `input-${node.name}`;
        const val = formValues[node.name] ?? '';
        return (
          <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label htmlFor={inputId}>{node.label}</label>
            <input
              id={inputId}
              name={node.name}
              type="text"
              placeholder={node.hint}
              value={val}
              disabled={isSubmitting}
              onChange={(e) => handleInputChange(node.name, e.target.value)}
            />
          </div>
        );
      }

      case 'Button':
        return (
          <button key={key} type={node.type ?? 'button'} disabled={isSubmitting}>
            {isSubmitting && node.type === 'submit' ? 'Submitting...' : node.text}
          </button>
        );
    }
  };

  const currentScreen = screenMap.get(currentScreenId);

  if (!currentScreen) {
    return <div>Unknown screen: {currentScreenId}</div>;
  }

  return (
    <main data-screen-id={currentScreen.id}>
      {currentScreen.components.map((node, idx) => renderComponent(node, `${currentScreen.id}-${idx}`))}
      {errorMessage && (
        <p role="alert" style={{ display: 'none' }}>
          {errorMessage}
        </p>
      )}
    </main>
  );
};
