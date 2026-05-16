import { createLocalEntity } from '@/lib/localStore';
import { localUploadFile } from '@/lib/localUpload';

export const panoApi = {
  entities: {
    SchoolSettings: createLocalEntity('SchoolSettings'),
    Announcement: createLocalEntity('Announcement'),
    DutyStaff: createLocalEntity('DutyStaff'),
    Slide: createLocalEntity('Slide'),
    SchoolBirthday: createLocalEntity('SchoolBirthday'),
    CustomModule: createLocalEntity('CustomModule'),
    YouTube: createLocalEntity('YouTube'),
  },
  integrations: {
    Core: {
      UploadFile: localUploadFile,
    },
  },
};
