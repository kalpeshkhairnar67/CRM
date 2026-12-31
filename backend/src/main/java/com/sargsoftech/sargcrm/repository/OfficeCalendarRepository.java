package com.sargsoftech.sargcrm.repository;

import com.sargsoftech.sargcrm.entity.OfficeCalendarDay;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface OfficeCalendarRepository extends JpaRepository<OfficeCalendarDay, LocalDate> {
    List<OfficeCalendarDay> findAllByDateBetweenOrderByDateAsc(LocalDate start, LocalDate end);
}
