export type DeclineReason = 'insufficient_funds' | 'invalid_card' | 'expired_card';

export type SubmitResult =
    | { status: 'authorized'; transactionId: string }
    | { status: 'declined'; reason: DeclineReason };

export type ComponentNode =
    | {
    componentType: 'Form';
    gap?: number;
    eventOnSubmit: string;
    components: ComponentNode[];
}
    | {
    componentType: 'Container';
    gap?: number;
    components: ComponentNode[];
}
    | {
    componentType: 'Text';
    text: string;
}
    | {
    componentType: 'Input';
    name: string;
    label: string;
    hint?: string;
}
    | {
    componentType: 'Button';
    type?: 'submit' | 'button' | 'reset';
    text: string;
};

export interface ScreenDefinition {
    id: string;
    components: ComponentNode[];
}

export type FlowAction =
    | {
    type: 'submitPayment';
    eventOnSuccess: string;
    eventOnError: string;
}
    | {
    type: 'navigate';
    screenId: string;
};

export interface FlowEventDefinition {
    type: string;
    actions: FlowAction[];
}

export interface FlowDefinition {
    screens: ScreenDefinition[];
    events: FlowEventDefinition[];
}
