import { Component, VERSION } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SHARED_IMPORTS } from './shared-imports';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,SHARED_IMPORTS],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  name = 'Angular ' + VERSION.major;
}
