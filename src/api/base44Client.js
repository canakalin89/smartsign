import { createLocalEntity } from '@/lib/localStore';
import { localUploadFile } from '@/lib/localUpload';

export const base44 = {
  entities: {
    SchoolSettings: createLocalEntity('SchoolSettings'),
    Announcement: createLocalEntity('Announcement'),
    DutyStaff: createLocalEntity('DutyStaff'),
    Slide: createLocalEntity('Slide'),
    SchoolBirthday: createLocalEntity('SchoolBirthday'),
    YouTube: createLocalEntity('YouTube'),
    ClassSchedule: createLocalEntity('ClassSchedule'),
  },
  integrations: {
    Core: {
      UploadFile: localUploadFile,
    },
  },
};
