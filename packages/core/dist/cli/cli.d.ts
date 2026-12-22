export interface CliSuccessOptions {
    start: number;
    title?: string;
}
export interface CliErrorOptions {
    error: unknown;
    title?: string;
}
export declare class CLI {
    private spinner;
    constructor(text?: string);
    start(): void;
    succeed({ start, title }: CliSuccessOptions): string;
    fail({ error, title }: CliErrorOptions): void;
    info(label: string, value: unknown): void;
    success(label: string, value: unknown): void;
    warning(message: string): void;
    section(title: string): void;
    line(): void;
    blank(): void;
}
//# sourceMappingURL=cli.d.ts.map