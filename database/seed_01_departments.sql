
-- Seed fictional departments for a fresh EMS database
-- Safe to run repeatedly: existing department names are skipped

MERGE INTO DEPARTMENTS target
USING (
    SELECT 'Network Administration' AS DEPARTMENT_NAME,
           'Manages network infrastructure and connectivity.' AS DESCRIPTION
    FROM DUAL
    UNION ALL
    SELECT 'Software Development',
           'Develops and maintains business applications.'
    FROM DUAL
    UNION ALL
    SELECT 'IT Support',
           'Provides technical support and IT services.'
    FROM DUAL
    UNION ALL
    SELECT 'Information Technology',
           'Manages IT systems and technology operations.'
    FROM DUAL
    UNION ALL
    SELECT 'Administration',
           'Handles administrative and office operations.'
    FROM DUAL
    UNION ALL
    SELECT 'Marketing',
           'Manages marketing campaigns and brand activities.'
    FROM DUAL
    UNION ALL
    SELECT 'Quality Assurance',
           'Ensures software and service quality.'
    FROM DUAL
    UNION ALL
    SELECT 'Customer Service',
           'Handles customer inquiries and support.'
    FROM DUAL
) source
ON (target.DEPARTMENT_NAME = source.DEPARTMENT_NAME)
WHEN NOT MATCHED THEN
    INSERT (DEPARTMENT_NAME, DESCRIPTION, CREATED_AT)
    VALUES (source.DEPARTMENT_NAME, source.DESCRIPTION, CURRENT_TIMESTAMP);

COMMIT;
