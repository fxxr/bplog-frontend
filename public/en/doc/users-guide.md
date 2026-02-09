# Blood Pressure Diary

#### [Quick Start](quick-start.html)

[[toc]]

## Introduction {#intro}

The Blood Pressure Diary web application (bplog.io) allows you to record your blood pressure readings, analyze them through a variety of charts, and generate reports for your doctor that can be printed or sent as files.

- Fast and simple data entry — just eight taps on a phone or seven keystrokes 
on a computer, typically taking no more than 8 seconds.
- Comprehensive visualizations — a full set of charts and diagrams to help you analyze your blood pressure trends over any period.
- Automatic diary creation — generates a standard morning and evening log, 
  commonly requested by doctors for patients with suspected cardiovascular conditions.

## Diary {#diary}

### Reading Journal {#journal}

The reading journal is a table where each row represents a blood pressure 
reading: date and time of measurement, systolic pressure (SYS), diastolic 
pressure (DIA), pulse rate. If enabled in the Settings, additional values 
such as notes, medication, and irregular pulse are displayed as icons.

![Log](images/main.png)

### Adding a New Reading {#new-input}

[[[ add-reading.md ]]]

### Measurement Series {#measurement-series}

The app supports measurement series to improve accuracy by selecting either the lowest values or the average of multiple readings. The "collapse" algorithm can be changed in the [Settings](#settings). By default, minimum values are taken for each parameter in the series.

![Measurement Series](images/series.png)

### Historical Input Helper {#historical-input-helper}

If you're entering readings for dates before yesterday, the form shows an extra section where you can set up to three daily measurement times. Once data for one day is entered, the form automatically moves to the next day and selects one of your chosen times.

![Historical Input](images/historical-input.png)

## Charts {#charts}

### Blood Pressure Chart {#chart}

This chart displays the three main indicators measured by the blood pressure monitor: systolic (SYS) pressure, diastolic (DIA) pressure, and pulse rate. Light blue background areas denote the range of normal blood pressure.

![Blood Pressure Chart](images/chart.png)

### Pulse Pressure Chart {#chart-pp}

This chart shows pulse pressure values, calculated as the difference between systolic and diastolic pressures. Normal pulse pressure ranges from 40 to 50 mmHg. Higher pulse pressures indicate greater arterial wall stress and increased cardiovascular risks. Persistently high pulse pressure (above 60 mmHg) can stiffen and damage arterial walls. Low pulse pressure (below 40 mmHg) may indicate heart failure, significant blood loss, or aortic stenosis.

![Pulse Pressure Chart](images/pp.png)

### Mean Arterial Pressure Chart {#chart-mean}

Mean arterial pressure (MAP) is calculated as:

&nbsp;&nbsp;&nbsp;```1/3 SYS + 2/3 DIA```

where SYS is the systolic pressure and DIA is the diastolic pressure.

MAP is a key indicator of organ blood supply. MAP above 90 mmHg is linked to a higher risk of cardiovascular disease. Extremely high MAP (over 110 mmHg) may indicate cardiovascular stress, while MAP below 60 mmHg risks insufficient organ perfusion.

![Mean Arterial Pressure Chart](images/mean.png)

### Blood Pressure Distribution Charts {#distribution}

These charts show the percentage and structural distribution of blood pressure values by categories.

![Distribution Charts](images/distribution.png)

## Morning and Evening Diary {#am-pm-diary}

This standard diary format is often assigned by doctors in clinics. Each diary row records the date, blood pressure, and pulse readings for the morning and evening.

![Morning/Evening Diary](images/am-pm-diary.png)

## Data Export {#export}

All data can be exported as PDF or CSV files. You can optionally include one 
or more charts in the PDF document.

![Export](images/export.png)

## Settings {#settings}

![Settings](images/settings.png)

### Additional Parameters

In Settings, you can enable additional fields for blood pressure entry:

1. Arm (which arm was used for measurement)
2. Well-being (how the user felt during measurement)
3. Position (sitting, standing, or lying down)
4. Arrhythmia (irregular heartbeat detected by some monitors)
5. Medication (if taken before measurement)
6. Notes (any comments related to the measurement)

### Measurement Series

You can configure the algorithm for measurement series: choose either the minimum or average values.