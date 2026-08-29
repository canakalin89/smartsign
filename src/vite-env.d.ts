/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

declare module 'react-grid-layout' {
  import * as React from 'react';
  export class Responsive extends React.Component<any> {}
  export function WidthProvider(Component: any): any;
}
