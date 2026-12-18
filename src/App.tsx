import React from 'react';
import { FlowRunner } from './form/FlowRunner';
import { FlowDefinition } from './form/FlowTypes';
import { submitPayment } from './form/mockSubmitPayment';

const primerFlowJson: FlowDefinition = {
  screens: [
    {
      id: 'start-screen',
      components: [
        {
          componentType: 'Form',
          gap: 2,
          eventOnSubmit: 'PAY_WITH_DUCKS',
          components: [
            { componentType: 'Text', text: 'Pay with Ducks' },
            {
              componentType: 'Text',
              text: '1. Go to your Ducks app to get your Duck code.',
            },
            {
              componentType: 'Text',
              text: '2. Paste your Duck code here.',
            },
            {
              componentType: 'Input',
              name: 'duckCode',
              label: 'Duck code',
              hint: '1234',
            },
            {
              componentType: 'Button',
              type: 'submit',
              text: 'Pay',
            },
          ],
        },
      ],
    },
    {
      id: 'success-screen',
      components: [
        {
          componentType: 'Container',
          gap: 1,
          components: [
            { componentType: 'Text', text: 'Payment authorized 🎉' },
            { componentType: 'Text', text: 'Your payment is complete.' },
          ],
        },
      ],
    },
    {
      id: 'error-screen',
      components: [
        {
          componentType: 'Container',
          gap: 1,
          components: [
            { componentType: 'Text', text: 'Payment failed' },
            {
              componentType: 'Text',
              text: 'Please try again or use a different payment method.',
            },
          ],
        },
      ],
    },
  ],
  events: [
    {
      type: 'PAY_WITH_DUCKS',
      actions: [
        {
          type: 'submitPayment',
          eventOnSuccess: 'PAYMENT_AUTHORIZED',
          eventOnError: 'PAYMENT_FAILED',
        },
      ],
    },
    {
      type: 'PAYMENT_AUTHORIZED',
      actions: [{ type: 'navigate', screenId: 'success-screen' }],
    },
    {
      type: 'PAYMENT_FAILED',
      actions: [{ type: 'navigate', screenId: 'error-screen' }],
    },
  ],
};

export const App: React.FC = () => {
  return (
    <FlowRunner
      flow={primerFlowJson}
      submitPayment={(data) => submitPayment(data, { delayMs: 1000, forceOutcome: 'error' })}
    />
  );
};

export default App;
