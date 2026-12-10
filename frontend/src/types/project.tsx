export interface ProjectStep {
    id: number
    idProject: number
    title: string
    descriptionStep: string | null
    completed: boolean | null
    posX: number
    posY: number
}

export interface StepConnection {
    id: number
    fromStepId: number
    toStepId: number
}