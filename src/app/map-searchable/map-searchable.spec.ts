import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapSearchable } from './map-searchable';

describe('MapSearchable', () => {
  let component: MapSearchable;
  let fixture: ComponentFixture<MapSearchable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapSearchable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapSearchable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
