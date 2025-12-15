export enum LightStatus {
  NORMAL = 'Normal',
  BROKEN = 'Broken'
}

export interface Light {
  id: string;
  positionIndex: number; // 1-based index
  isOn: boolean;
  status: LightStatus;
}

export interface Classroom {
  id: string; // The Classroom Number/ID (e.g., "A-101")
  createdAt: number;
  lightCount: number;
  lights: Light[];
}

export interface LogRecord {
  id: string;
  timestamp: string; // ISO String
  classroomId: string;
  lightPosition: number;
  action: 'TURN_ON' | 'TURN_OFF' | 'REPORT_BROKEN' | 'REPAIR';
  currentStatus: LightStatus;
}

export type ViewState = 'dashboard' | 'setup' | 'control' | 'logs';