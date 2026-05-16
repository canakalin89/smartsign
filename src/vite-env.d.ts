/// <reference types="vite/client" />

declare module 'react-grid-layout' {
  import * as React from 'react';
  export class Responsive extends React.Component<any> {}
  export function WidthProvider(Component: any): any;
}
