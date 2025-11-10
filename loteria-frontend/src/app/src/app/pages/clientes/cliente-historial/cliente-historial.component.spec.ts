import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteHistorialComponent } from './cliente-historial.component';

describe('ClienteHistorialComponent', () => {
  let component: ClienteHistorialComponent;
  let fixture: ComponentFixture<ClienteHistorialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteHistorialComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteHistorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
