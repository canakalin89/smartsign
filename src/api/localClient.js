import { createLocalEntity } from '@/lib/localStore';
import { localUploadFile } from '@/lib/localUpload';
import { IS_LAN, createLanEntity } from '@/lib/lanClient';

const createEntity = IS_LAN ? createLanEntity : createLocalEntity;

export const panoApi = {
  entities: {
    SchoolSettings: createEntity('SchoolSettings'),
    Announcement: createEntity('Announcement'),
    DutyStaff: createEntity('DutyStaff'),
    Slide: createEntity('Slide'),
    SchoolBirthday: createEntity('SchoolBirthday'),
    CustomModule: createEntity('CustomModule'),
    YouTube: createEntity('YouTube'),
  },
  integrations: {
    Core: {
      UploadFile: localUploadFile,
    },
  },
};
