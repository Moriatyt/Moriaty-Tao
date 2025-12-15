import { Classroom, Light, LightStatus, LogRecord } from '../types';

const CLASSROOMS_KEY = 'lumiclass_classrooms';
const LOGS_KEY = 'lumiclass_logs';

// Helper to simulate DB interaction
const getStoredClassrooms = (): Classroom[] => {
  const data = localStorage.getItem(CLASSROOMS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveStoredClassrooms = (classrooms: Classroom[]) => {
  localStorage.setItem(CLASSROOMS_KEY, JSON.stringify(classrooms));
};

const getStoredLogs = (): LogRecord[] => {
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveLog = (log: LogRecord) => {
  const logs = getStoredLogs();
  logs.unshift(log); // Add to beginning
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
};

// Public API
export const StorageService = {
  getAllClassrooms: (): Classroom[] => {
    return getStoredClassrooms();
  },

  addClassroom: (id: string, lightCount: number): boolean => {
    const classrooms = getStoredClassrooms();
    if (classrooms.find(c => c.id === id)) {
      return false; // Already exists
    }

    const newLights: Light[] = Array.from({ length: lightCount }, (_, i) => ({
      id: `${id}-L${i + 1}`,
      positionIndex: i + 1,
      isOn: false,
      status: LightStatus.NORMAL
    }));

    const newClassroom: Classroom = {
      id,
      createdAt: Date.now(),
      lightCount,
      lights: newLights
    };

    classrooms.push(newClassroom);
    saveStoredClassrooms(classrooms);
    return true;
  },

  deleteClassroom: (id: string) => {
    const classrooms = getStoredClassrooms().filter(c => c.id !== id);
    saveStoredClassrooms(classrooms);
  },

  toggleLight: (classroomId: string, lightIndex: number, newState: boolean) => {
    const classrooms = getStoredClassrooms();
    const classroom = classrooms.find(c => c.id === classroomId);
    if (classroom && classroom.lights[lightIndex]) {
      classroom.lights[lightIndex].isOn = newState;
      saveStoredClassrooms(classrooms);

      // Log it
      saveLog({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        classroomId,
        lightPosition: lightIndex + 1,
        action: newState ? 'TURN_ON' : 'TURN_OFF',
        currentStatus: classroom.lights[lightIndex].status
      });
    }
  },

  toggleAllLights: (classroomId: string, newState: boolean) => {
    const classrooms = getStoredClassrooms();
    const classroom = classrooms.find(c => c.id === classroomId);
    if (classroom) {
      classroom.lights.forEach(l => {
        if (l.status === LightStatus.NORMAL) {
          l.isOn = newState;
        }
      });
      saveStoredClassrooms(classrooms);
       // Log batch action (simplified as one system log for brevity in this demo)
       saveLog({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        classroomId,
        lightPosition: 0, // 0 indicates ALL
        action: newState ? 'TURN_ON' : 'TURN_OFF',
        currentStatus: LightStatus.NORMAL
      });
    }
  },

  setLightStatus: (classroomId: string, lightIndex: number, status: LightStatus) => {
    const classrooms = getStoredClassrooms();
    const classroom = classrooms.find(c => c.id === classroomId);
    if (classroom && classroom.lights[lightIndex]) {
      classroom.lights[lightIndex].status = status;
      // If broken, force off
      if (status === LightStatus.BROKEN) {
        classroom.lights[lightIndex].isOn = false;
      }
      saveStoredClassrooms(classrooms);

      saveLog({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        classroomId,
        lightPosition: lightIndex + 1,
        action: status === LightStatus.BROKEN ? 'REPORT_BROKEN' : 'REPAIR',
        currentStatus: status
      });
    }
  },

  getLogs: (classroomIdFilter?: string): LogRecord[] => {
    const logs = getStoredLogs();
    if (classroomIdFilter) {
      return logs.filter(l => l.classroomId.includes(classroomIdFilter));
    }
    return logs;
  }
};