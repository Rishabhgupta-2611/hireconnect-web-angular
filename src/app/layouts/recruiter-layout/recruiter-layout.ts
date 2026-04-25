import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../../shared/components/navbar/navbar';
import { Footer } from '../../shared/components/footer/footer';
import { RecruiterSidebar } from '../../shared/components/recruiter-sidebar/recruiter-sidebar';

@Component({
  selector: 'app-recruiter-layout',
  imports: [RouterOutlet, Navbar, Footer, RecruiterSidebar],
  templateUrl: './recruiter-layout.html',
  styleUrl: './recruiter-layout.scss',
})
export class RecruiterLayout {}
