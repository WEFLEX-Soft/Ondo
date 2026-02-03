package com.ondo.ondoback.student.repository;

import java.util.Optional;

public interface OndoRepository {

    void save(Long studentId, Double ondo);

    Optional<String> findRecentOndo(Long studentId);
}
