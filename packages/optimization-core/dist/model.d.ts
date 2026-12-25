export type VariableType = "continuous" | "integer" | "binary";
export interface Variable {
    id: string;
    type: VariableType;
    lowerBound?: number;
    upperBound?: number;
}
export interface ObjectiveTerm {
    variableId: string;
    coefficient: number;
}
export interface Objective {
    sense: "min" | "max";
    terms: ObjectiveTerm[];
    constant?: number;
}
export interface ConstraintTerm {
    variableId: string;
    coefficient: number;
}
export interface Constraint {
    id: string;
    terms: ConstraintTerm[];
    lowerBound?: number;
    upperBound?: number;
}
export interface OptimizationModel {
    variables: Variable[];
    objective: Objective;
    constraints: Constraint[];
    metadata?: Record<string, unknown>;
}
//# sourceMappingURL=model.d.ts.map