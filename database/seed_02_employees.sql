
-- Seed fictional employees for a fresh EMS database
-- Existing emails are skipped to prevent duplicates

MERGE INTO EMPLOYEES target
USING (
    SELECT 'Aditya' FIRST_NAME, 'Pratama' LAST_NAME,
           'aditya.pratama@example.com' EMAIL, '081200000001' PHONE_NUMBER,
           'IT Support Specialist' JOB_TITLE, 6500000 SALARY,
           DATE '2024-01-15' HIRE_DATE, 'Information Technology' DEPARTMENT
    FROM DUAL
    UNION ALL
    SELECT 'Nadia', 'Putri', 'nadia.putri@example.com', '081200000002',
           'Network Engineer', 7500000, DATE '2023-06-01', 'Network Administration'
    FROM DUAL
    UNION ALL
    SELECT 'Rizky', 'Saputra', 'rizky.saputra@example.com', '081200000003',
           'Software Developer', 8500000, DATE '2022-03-10', 'Software Development'
    FROM DUAL
    UNION ALL
    SELECT 'Dewi', 'Anggraini', 'dewi.anggraini@example.com', '081200000004',
           'HR Administrator', 7000000, DATE '2023-02-20', 'Administration'
    FROM DUAL
    UNION ALL
    SELECT 'Fajar', 'Ramadhan', 'fajar.ramadhan@example.com', '081200000005',
           'Marketing Specialist', 6800000, DATE '2024-04-01', 'Marketing'
    FROM DUAL
    UNION ALL
    SELECT 'Maya', 'Lestari', 'maya.lestari@example.com', '081200000006',
           'Quality Assurance Engineer', 8000000, DATE '2022-08-15', 'Quality Assurance'
    FROM DUAL
    UNION ALL
    SELECT 'Bima', 'Nugraha', 'bima.nugraha@example.com', '081200000007',
           'IT Support Engineer', 6200000, DATE '2024-02-01', 'IT Support'
    FROM DUAL
    UNION ALL
    SELECT 'Aisyah', 'Rahmawati', 'aisyah.rahmawati@example.com', '081200000008',
           'Network Administrator', 7800000, DATE '2023-09-01', 'Network Administration'
    FROM DUAL
    UNION ALL
    SELECT 'Kevin', 'Wijaya', 'kevin.wijaya@example.com', '081200000009',
           'Customer Service Officer', 5500000, DATE '2024-05-15', 'Customer Service'
    FROM DUAL
) source
ON (target.EMAIL = source.EMAIL)
WHEN NOT MATCHED THEN
    INSERT (
        FIRST_NAME, LAST_NAME, EMAIL, PHONE_NUMBER,
        JOB_TITLE, SALARY, HIRE_DATE, DEPARTMENT,
        CREATED_AT
    )
    VALUES (
        source.FIRST_NAME, source.LAST_NAME, source.EMAIL,
        source.PHONE_NUMBER, source.JOB_TITLE, source.SALARY,
        source.HIRE_DATE, source.DEPARTMENT, CURRENT_TIMESTAMP
    );

COMMIT;
