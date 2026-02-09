import {Html5QrcodeScanner} from 'html5-qrcode'
import {useEffect, useRef} from 'react'
import {sendCaughtError} from '../app/logging.js'

const qrCodeScannerId = 'qr-code-scanner'
const scannerIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-scan"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7v-1a2 2 0 0 1 2 -2h2" /><path d="M4 17v1a2 2 0 0 0 2 2h2" /><path d="M16 4h2a2 2 0 0 1 2 2v1" /><path d="M16 20h2a2 2 0 0 0 2 -2v-1" /><path d="M5 12l14 0" /></svg>'
const imageFileIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" fill="#000000" viewBox="0 0 256 256"><path d="M216,44H72A12,12,0,0,0,60,56V76H40A12,12,0,0,0,28,88V200a12,12,0,0,0,12,12H184a12,12,0,0,0,12-12V180h20a12,12,0,0,0,12-12V56A12,12,0,0,0,216,44ZM68,56a4,4,0,0,1,4-4H216a4,4,0,0,1,4,4v72.4l-16.89-16.89a12,12,0,0,0-17,0l-22.83,22.83L116.49,87.51a12,12,0,0,0-17,0L68,119ZM188,200a4,4,0,0,1-4,4H40a4,4,0,0,1-4-4V88a4,4,0,0,1,4-4H60v84a12,12,0,0,0,12,12H188Zm28-28H72a4,4,0,0,1-4-4V130.34l37.17-37.17a4,4,0,0,1,5.66,0l49.66,49.66a4,4,0,0,0,5.65,0l25.66-25.66a4,4,0,0,1,5.66,0L220,139.71V168A4,4,0,0,1,216,172ZM164,84a8,8,0,1,1,8,8A8,8,0,0,1,164,84Z"></path></svg>'

function scannerRusTranslator() {
  const translations = [
    // Html5QrcodeStrings
    {en: "QR code parse error, error =", ru: "Ошибка при чтении QR-кода: "},
    {en: "Error getting userMedia, error =", ru: "Ошибка доступа к userMedia: "},
    {
      en: "The device doesn't support navigator.mediaDevices , only supported cameraIdOrConfig in this case is deviceId parameter (string)",
      ru: "Устройство не поддерживает navigator.mediaDevices, единственным поддерживаемым cameraIdOrConfig в случае параметра deviceId (строка)"
    },
    {
      en: "Camera streaming not supported by the browser.",
      ru: "Передача данных с камеры не поддерживается браузером"},
    {
      en: "Unable to query supported devices, unknown error.",
      ru: "Не удалось получить список поддерживаемых устройств - неизвестная ошибка"
    },
    {
      en: "Camera access is only supported in secure context like https or localhost.",
      ru: "Доступ к камере поддерживается только при работе приложения через протокол HTTPS или на localhost"
    },
    {en: "Scanner paused", ru: "Сканер поставлен на паузу"},

    // Html5QrcodeScannerStrings
    {en: "Scanning", ru: "Сканирование"},
    {en: "Idle", ru: "Не активен"},
    {en: "Error", ru: "Ошибка"},
    {en: "Permission", ru: "Разрешение"},
    {en: "No Cameras", ru: "Нет камер"},
    {en: "Last Match:", ru: "Последнее соответствие:"},
    {en: "Code Scanner", ru: "Сканер кода"},
    {en: "Request Camera Permissions", ru: "Отсканировать QR-код камерой"},
    {en: "Requesting camera permissions...", ru: "Запрашиваю доступ к камере..."},
    {en: "No camera found", ru: "Камера не найдена"},
    {en: "Stop Scanning", ru: "Остановить сканирование"},
    {en: "Start Scanning", ru: "Начать сканирование"},
    {en: "Switch On Torch", ru: "Включить подсветку"},
    {en: "Switch Off Torch", ru: "Выключить подсветку"},
    {en: "Failed to turn on torch", ru: "Не удалось включить подсветку"},
    {en: "Failed to turn off torch", ru: "Не удалось выключить подсветку"},
    {en: "Launching Camera...", ru: "Включаю камеру..."},
    {en: "Scan an Image File", ru: "Отсканировать QR-код на фотографии"},
    {en: "Scan using camera directly", ru: "Отсканировать используя камеру"},
    {en: "Select Camera", ru: "Выберите камеру"},
    {en: "Select Camera (2)", ru: "Выберите камеру"},
    {en: "Select Camera (3)", ru: "Выберите камеру"},
    {en: "Select Camera (4)", ru: "Выберите камеру"},
    {en: "Select Camera (5)", ru: "Выберите камеру"},
    {en: "Select Camera (6)", ru: "Выберите камеру"},
    {en: "Choose Image", ru: "Выбрать изображение"},
    {en: "Choose Another", ru: "Выбрать другое"},
    {en: "Choose Image - No image choosen", ru: "Выберите фото с QR-кодом"},
    {en: "No image choosen", ru: "Изображение не выбрано"},
    {en: "Anonymous Camera", ru: "Анонимная камера"},
    {en: "Or drop an image to scan", ru: "Или перетащите сюда изображение"},
    {
      en: "Or drop an image to scan (other files not supported)",
      ru: "Или перетащите сюда изображение (другие файлы не поддерживаются)"
    },
    {en: "zoom", ru: "Увеличение"},
    {en: "Loading image...", ru: "Загружаю изображение..."},
    {en: "Camera based scan", ru: "Сканирование с помощью камеры"},
    {en: "File based scan", ru: "Сканирование файла изображения"},

    // LibraryInfoStrings
    {en: "Powered by ", ru: "Работает с помощью "},
    {en: "Report issues", ru: "Сообщить об ошибке"},

    // Others
    {en: "NotAllowedError: Permission denied", ru: "В доступе отказано"}
  ]

  function translateText(text) {
    const translation = translations.find(t => t.en === text)
    if (!translation && text?.startsWith('Choose Another')) {
      return translations.find(t => t.en === 'Choose Another')?.ru ?? text
    }
    return translation ? translation.ru : text
  }

  function translateTextNodes(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent = translateText(node.textContent.trim());
    }
    else if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.nodeName === 'IMG') {
        if (node.alt === 'Camera based scan') {
          node.outerHTML = scannerIcon
        }
        else if (node.alt === 'Fule based scan') {
          node.outerHTML = imageFileIcon
        }
      }
      else {
        for (let i = 0; i < node.childNodes.length; i++) {
          translateTextNodes(node.childNodes[i])
        }
      }
    }
  }

  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => translateTextNodes(node))
      }
    })
  })

  const config = {childList: true, subtree: true}
  observer.observe(document.body, config)

  translateTextNodes(document.body)

  return () => observer.disconnect()
}


function createConfig(props) {
  const config = {}
  if (props.fps) {
    config.fps = props.fps
  }
  if (props.qrbox) {
    config.qrbox = props.qrbox
  }
  if (props.aspectRatio) {
    config.aspectRatio = props.aspectRatio
  }
  if (props.disableFlip !== undefined) {
    config.disableFlip = props.disableFlip
  }
  return config
}

const QrCodeScanner = ({onSuccess, onError, lang, ...props}) => {
  const ref = useRef(null)

  useEffect(() => {
    const qrReaderRoot = document.getElementById(qrCodeScannerId)
    if (ref.current === null && qrReaderRoot) {
      const config = createConfig(props)
      ref.current = new Html5QrcodeScanner(qrCodeScannerId, config, false)
    }
    const qrCodeScanner = ref.current
    let shutdownTranslator

    setTimeout(() => {
      if (qrCodeScanner && qrReaderRoot?.innerHTML === '') {
        qrCodeScanner.render(onSuccess, onError)
        if (lang === 'ru') {
          shutdownTranslator = scannerRusTranslator(qrReaderRoot)
        }
      }
    }, 0)

    return () => {
      qrCodeScanner?.clear().catch(err => sendCaughtError(err, 'qrCodeScanner.clear()'))
      shutdownTranslator?.()
    }
  }, [])

  return <div id={qrCodeScannerId}/>
}

export default QrCodeScanner