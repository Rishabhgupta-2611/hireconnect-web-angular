import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../../shared/components/navbar/navbar';
import { Footer } from '../../shared/components/footer/footer';
import { CandidateSidebar } from '../../shared/components/candidate-sidebar/candidate-sidebar';

@Component({
  selector: 'app-candidate-layout',
  imports: [RouterOutlet, Navbar, Footer, CandidateSidebar],
  templateUrl: './candidate-layout.html',
  styleUrl: './candidate-layout.scss',
})
export class CandidateLayout {}
