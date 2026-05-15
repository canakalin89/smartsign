/// <reference types="vite/client" />

declare module '@base44/sdk' {
  export const base44: any;
}

declare module '@base44/sdk/dist/utils/axios-client' {
  export function createAxiosClient(options: any): any;
}

declare module 'react-grid-layout' {
  import * as React from 'react';
  export class Responsive extends React.Component<any> {}
  export function WidthProvider(Component: any): any;
}
